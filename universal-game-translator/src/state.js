/**
 * Application state and actions.
 *
 * Everything here runs locally in the browser. There is no translation backend and
 * no game integration, so the demo engine produces clearly labelled fixture
 * content and every unavailable capability reports itself as unsupported.
 */
import {
  DEFAULT_SETTINGS,
  DEFAULT_CONFIG,
  SEED_DICTIONARY,
  SUPPORTED_GAMES,
  PLATFORMS,
  DEMO_SCRIPT,
  DEMO_FIXTURE_TARGETS,
  RELAY_DEFAULTS,
  languageLabel,
  languageDirection,
  modeLabel,
  findGameByTitle,
  findGameById,
  gameTitleKey,
  normalizeGame
} from './data/catalog.js';
import { askAI, brainSearch, companionReply, aiServiceResult } from './services/aiService.js';

const STORAGE_KEYS = {
  settings: 'ugt.settings.v1',
  config: 'ugt.config.v1',
  sessions: 'ugt.sessions.v1',
  games: 'ugt.games.v1',
  dictionary: 'ugt.dictionary.v1',
  gameState: 'ugt.game-state.v1',
  relay: 'ugt.relay.v1',
  overlay: 'ugt.overlay-display.v1'
};

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch (error) {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

export function clone(value) {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

/** Deep-merge stored values over defaults so new fields always exist. */
function withDefaults(defaults, stored) {
  if (Array.isArray(defaults)) return Array.isArray(stored) ? stored : clone(defaults);
  if (typeof defaults !== 'object' || defaults === null) {
    return stored === undefined ? defaults : stored;
  }
  const result = {};
  for (const [key, value] of Object.entries(defaults)) {
    result[key] = withDefaults(value, stored ? stored[key] : undefined);
  }
  return result;
}

export function setPath(target, path, value) {
  const parts = path.split('.');
  let node = target;
  for (let index = 0; index < parts.length - 1; index += 1) {
    if (typeof node[parts[index]] !== 'object' || node[parts[index]] === null) {
      node[parts[index]] = {};
    }
    node = node[parts[index]];
  }
  node[parts[parts.length - 1]] = value;
}

export function getPath(target, path) {
  return path
    .split('.')
    .reduce((node, part) => (node === undefined || node === null ? undefined : node[part]), target);
}

function retentionDays(value) {
  if (value === '7-days') return 7;
  if (value === '30-days') return 30;
  if (value === '90-days') return 90;
  return null;
}

const OVERLAY_POSITIONS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

/** Stored values are mapped back onto the option lists the settings page offers. */
function normalizeSettings(settings) {
  if (!OVERLAY_POSITIONS.includes(settings.overlay.position)) {
    settings.overlay.position = 'bottom-right';
  }
  return settings;
}

const storedSettings = normalizeSettings(
  withDefaults(DEFAULT_SETTINGS, readJSON(STORAGE_KEYS.settings, null))
);
const storedConfig = withDefaults(DEFAULT_CONFIG, readJSON(STORAGE_KEYS.config, null));
const storedGameState = readJSON(STORAGE_KEYS.gameState, null) || {};
const storedGames = readJSON(STORAGE_KEYS.games, []);
const storedSessions = readJSON(STORAGE_KEYS.sessions, []);
const storedDictionary = readJSON(STORAGE_KEYS.dictionary, null);
const storedRelay = readJSON(STORAGE_KEYS.relay, null);
const storedOverlay = readJSON(STORAGE_KEYS.overlay, null);

function freshSessions() {
  const sessions = Array.isArray(storedSessions) ? storedSessions : [];
  if (!storedSettings.privacy.keepHistory) return [];
  const days = retentionDays(storedSettings.privacy.memoryRetention);
  if (days === null) return sessions;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return sessions.filter((session) => new Date(session.startedAt).getTime() >= cutoff);
}

const state = {
  route: 'home',

  activeGame: normalizeActiveGame(storedGameState.activeGame),
  customGames: Array.isArray(storedGames) ? storedGames : [],
  recentGames: Array.isArray(storedGameState.recentGames) ? storedGameState.recentGames : [],
  gameQuery: '',
  manualDraft: { title: '', platform: 'pc', version: '', error: null },

  config: storedConfig,
  engine: { phase: 'idle', startedAt: null, segments: [], error: null },
  correction: null,

  sessions: freshSessions(),
  resumeContext: null,

  dictionary: Array.isArray(storedDictionary) ? storedDictionary : clone(SEED_DICTIONARY),
  dictionaryDraft: { term: '', note: '', error: null },

  settings: storedSettings,
  settingsDraft: null,
  settingsErrors: {},

  studioTool: null,

  spoilerLevel: 'mild',

  scan: { image: null, question: '', result: null, error: null, questionError: null },
  exploration: { image: null, result: null, error: null },
  brain: { query: '', result: null, error: null },
  quest: { question: '', answer: null, error: null },
  enemy: { question: '', answer: null, error: null },
  companion: {
    personality: 'coach',
    style: 'short',
    voiceId: 'voice-young-f',
    messages: [],
    draft: '',
    error: null
  },
  coop: {
    mode: 'online-coop',
    members: [
      { id: 'm1', name: 'Player one (you)', role: 'DPS', language: 'en' },
      { id: 'm2', name: 'Guest two', role: 'Support', language: 'fa' },
      { id: 'm3', name: 'Guest three', role: 'Scout', language: 'en' }
    ],
    draft: { name: '', role: 'DPS', language: 'en', error: null },
    objective: 'Hold the eastern gate while the convoy wagons are searched.',
    chat: { text: '', result: null, error: null }
  },

  /**
   * Multi-device subtitle relay. The preferences are stored locally; the relay
   * server itself would have to run on a computer on the same network, which a
   * browser page cannot do.
   */
  relay: {
    enabled: storedRelay && typeof storedRelay.enabled === 'boolean' ? storedRelay.enabled : RELAY_DEFAULTS.enabled,
    address:
      storedRelay && typeof storedRelay.address === 'string'
        ? storedRelay.address
        : RELAY_DEFAULTS.address,
    channel: RELAY_DEFAULTS.channel,
    mirrorTv: storedRelay ? storedRelay.mirrorTv !== false : RELAY_DEFAULTS.mirrorTv,
    mirrorPhone: storedRelay
      ? storedRelay.mirrorPhone !== false
      : RELAY_DEFAULTS.mirrorPhone,
    devices:
      storedRelay && Array.isArray(storedRelay.devices)
        ? storedRelay.devices
        : [
            { id: 'display-tv', name: 'Living-room TV', role: 'tv' },
            { id: 'display-phone', name: 'This phone', role: 'phone' }
          ],
    draft: { name: '', role: 'monitor', error: null },
    error: null,
    status: 'Unsupported'
  },

  /**
   * Full-screen subtitle display: the translation shown directly over the app,
   * like a subtitle overlay. It covers the app window only — a browser page can
   * never cover another application.
   */
  overlay: {
    open: false,
    scale: storedOverlay && Number.isFinite(storedOverlay.scale) ? storedOverlay.scale : 100,
    background:
      storedOverlay && Number.isFinite(storedOverlay.background)
        ? storedOverlay.background
        : 45,
    showOriginal:
      storedOverlay && typeof storedOverlay.showOriginal === 'boolean'
        ? storedOverlay.showOriginal
        : true,
    controlsVisible: true,
    error: null
  },

  notice: null
};

const listeners = new Set();

export function getState() {
  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function emit() {
  for (const listener of listeners) listener(state);
}

/**
 * Applies the application language to the document: `lang` plus the layout
 * direction. Persian and Arabic switch the shell to RTL; everything else is LTR.
 */
export function applyDocumentLanguage(code) {
  if (typeof document === 'undefined') return;
  const direction = languageDirection(code);
  const root = document.documentElement;
  root.setAttribute('lang', code);
  root.setAttribute('dir', direction);
  root.dataset.direction = direction;
}

export function syncDocumentLanguage() {
  applyDocumentLanguage(state.settings.general.appLanguage);
}

/* ------------------------------------------------------------------ */
/* Demo engine                                                         */
/* ------------------------------------------------------------------ */

let ticker = null;
let scriptCursor = 0;
let segmentCounter = 0;

function pushDemoSegment() {
  const entry = DEMO_SCRIPT[scriptCursor % DEMO_SCRIPT.length];
  scriptCursor += 1;
  segmentCounter += 1;

  const { config } = state;
  const target = config.targetLanguage;
  const translation = entry.translations[target] || null;
  const sourceLanguage = config.sourceLanguage === 'auto' ? 'en' : config.sourceLanguage;

  const segment = {
    id: `seg-${segmentCounter}`,
    speaker: entry.speaker,
    original: entry.text,
    sourceLanguage,
    detectedSource: config.sourceLanguage === 'auto' ? 'en' : null,
    targetLanguage: target,
    translation,
    translationStatus: translation ? 'demo' : 'unavailable',
    audioStatus: config.dubbingEnabled
      ? 'Not generated — demo mode'
      : 'Off — dubbing disabled',
    at: new Date().toISOString(),
    corrected: false
  };

  state.engine.segments = [segment, ...state.engine.segments].slice(0, 12);
  emit();
}

function startTicker() {
  if (ticker) window.clearInterval(ticker);
  ticker = window.setInterval(pushDemoSegment, 4000);
}

function stopTicker() {
  if (ticker) window.clearInterval(ticker);
  ticker = null;
}

function validateStart() {
  if (!state.activeGame) return 'Select a game before starting translation.';
  if (
    state.config.sourceLanguage !== 'auto' &&
    state.config.sourceLanguage === state.config.targetLanguage
  ) {
    return 'Source and target languages must be different.';
  }
  if (state.config.mode === 'text' && !state.config.subtitlesEnabled && !state.config.dubbingEnabled) {
    return null;
  }
  if (!state.config.subtitlesEnabled && !state.config.dubbingEnabled && state.config.mode !== 'text') {
    return 'Enable at least one output: subtitles, AI dubbing or text mode.';
  }
  return null;
}

function deriveMode(subtitlesEnabled, dubbingEnabled) {
  if (subtitlesEnabled && dubbingEnabled) return 'subtitles_dubbing';
  if (subtitlesEnabled) return 'subtitles';
  if (dubbingEnabled) return 'dubbing';
  return 'text';
}

function rememberGame(game) {
  const rest = state.recentGames.filter((entry) => entry.id !== game.id);
  state.recentGames = [game, ...rest].slice(0, 4);
}

/** The active game and the recently played list survive a reload. */
function persistGameState() {
  writeJSON(STORAGE_KEYS.gameState, {
    activeGame: state.activeGame,
    recentGames: state.recentGames
  });
}

/** Relay preferences and the saved receiving displays. */
function persistRelay() {
  writeJSON(STORAGE_KEYS.relay, {
    enabled: state.relay.enabled,
    address: state.relay.address,
    channel: state.relay.channel,
    mirrorTv: state.relay.mirrorTv,
    mirrorPhone: state.relay.mirrorPhone,
    devices: state.relay.devices
  });
}

/** Full-screen subtitle display preferences. */
function persistOverlayDisplay() {
  writeJSON(STORAGE_KEYS.overlay, {
    scale: state.overlay.scale,
    background: state.overlay.background,
    showOriginal: state.overlay.showOriginal
  });
}

/** A game always carries a platform list and one selected platform. */
function normalizeActiveGame(game) {
  if (!game) return null;
  const platforms =
    Array.isArray(game.platforms) && game.platforms.length
      ? [...game.platforms]
      : [game.platform || 'pc'];
  return {
    ...game,
    platforms,
    platform: platforms.includes(game.platform) ? game.platform : platforms[0]
  };
}

function findGame(id) {
  return findGameById(id) || state.customGames.find((game) => game.id === id) || null;
}

function buildSessionSummary({ gameTitle, targetLanguage, mode, segmentCount }) {
  return [
    `${segmentCount} dialogue segment${segmentCount === 1 ? '' : 's'} shown from the local demo script.`,
    `Mode: ${modeLabel(mode)}. Target language: ${languageLabel(targetLanguage)}.`,
    `Game context: ${gameTitle}. Reference profile only — no game data was read.`
  ];
}

function endSession() {
  stopTicker();
  const startedAt = state.engine.startedAt;
  const segments = state.engine.segments;

  if (startedAt && state.activeGame) {
    const session = {
      id: `session-${startedAt}`,
      gameId: state.activeGame.id,
      gameTitle: state.activeGame.title,
      platform: state.activeGame.platform,
      startedAt: new Date(startedAt).toISOString(),
      endedAt: new Date().toISOString(),
      durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      segmentCount: segments.length,
      mode: state.config.mode,
      sourceLanguage: state.config.sourceLanguage,
      targetLanguage: state.config.targetLanguage,
      source: 'local',
      // The last dialogue segments are kept so resuming a session shows what was
      // on screen, not an empty panel.
      segments: segments.slice(0, 12).map((segment) => ({ ...segment })),
      summary: buildSessionSummary({
        gameTitle: state.activeGame.title,
        targetLanguage: state.config.targetLanguage,
        mode: state.config.mode,
        segmentCount: segments.length
      })
    };
    state.sessions = [session, ...state.sessions].slice(0, 20);
    if (state.settings.privacy.keepHistory) {
      writeJSON(STORAGE_KEYS.sessions, state.sessions);
    }
    state.resumeContext = session;
  }

  state.engine = {
    phase: 'stopped',
    startedAt: null,
    segments: state.engine.segments,
    error: null
  };
  emit();
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export const actions = {
  setRoute(route) {
    state.route = route;
    if (route === 'settings' && !state.settingsDraft) {
      state.settingsDraft = clone(state.settings);
      state.settingsErrors = validateSettings(state.settingsDraft);
    }
    emit();
  },

  dismissNotice() {
    state.notice = null;
    emit();
  },

  /* Game selection ------------------------------------------------- */

  setGameQuery(query) {
    state.gameQuery = query;
    emit();
  },

  selectGame(game) {
    const platforms =
      Array.isArray(game.platforms) && game.platforms.length
        ? [...game.platforms]
        : [game.platform || state.settings.general.defaultPlatform];
    state.activeGame = {
      ...clone(game),
      platforms,
      platform: platforms.includes(game.platform) ? game.platform : platforms[0]
    };
    rememberGame(state.activeGame);
    persistGameState();
    state.notice = { kind: 'info', text: `Active game: ${game.title}.` };
    emit();
  },

  /** Journey step: the player picks which platform they play this game on. */
  setGamePlatform(platformId) {
    if (!state.activeGame) {
      state.notice = { kind: 'error', text: 'Select a game before choosing its platform.' };
      emit();
      return { ok: false };
    }
    // Catalog games are limited to the platforms in their profile; a manual game
    // has no profile, so the platform the player picks becomes part of its context.
    const allowed = state.activeGame.custom
      ? PLATFORMS.map((platform) => platform.id)
      : state.activeGame.platforms || [];
    if (allowed.length && !allowed.includes(platformId)) {
      state.notice = {
        kind: 'error',
        text: 'That platform is not part of this game profile.'
      };
      emit();
      return { ok: false };
    }
    const platforms = state.activeGame.custom
      ? Array.from(new Set([platformId, ...(state.activeGame.platforms || [])]))
      : state.activeGame.platforms;
    state.activeGame = { ...state.activeGame, platforms, platform: platformId };
    state.recentGames = state.recentGames.map((game) =>
      game.id === state.activeGame.id
        ? { ...game, platforms, platform: platformId }
        : game
    );
    persistGameState();
    emit();
    return { ok: true };
  },

  setManualField(field, value) {
    state.manualDraft[field] = value;
    if (field === 'title') state.manualDraft.error = null;
    emit();
  },

  clearManualDraft() {
    state.manualDraft = { title: '', platform: 'pc', version: '', error: null };
    emit();
  },

  submitManualGame() {
    const draft = state.manualDraft;
    const title = draft.title.trim();
    if (!title) {
      draft.error = 'Enter a game title to add it.';
      emit();
      return { ok: false };
    }
    const duplicate =
      Boolean(findGameByTitle(title)) ||
      state.customGames.some(
        (game) => gameTitleKey(game.title) === gameTitleKey(title)
      );
    if (duplicate) {
      draft.error = 'That game is already in the list.';
      emit();
      return { ok: false };
    }

    const game = normalizeGame({
      id: `custom-${Date.now()}`,
      title,
      platform: draft.platform,
      version: draft.version,
      custom: true
    });

    state.customGames = [...state.customGames, game];
    writeJSON(STORAGE_KEYS.games, state.customGames);
    state.manualDraft = { title: '', platform: 'pc', version: '', error: null };
    actions.selectGame(game);
    state.notice = {
      kind: 'info',
      text: `${title} added. Game data is not available for it: translation runs in demo mode.`
    };
    emit();
    return { ok: true };
  },

  /* Translation configuration -------------------------------------- */

  setConfigField(path, value) {
    if (path === 'mode') {
      state.config.mode = value;
      state.config.subtitlesEnabled = value === 'subtitles' || value === 'subtitles_dubbing';
      state.config.dubbingEnabled = value === 'dubbing' || value === 'subtitles_dubbing';
    } else if (path === 'sourceLanguage') {
      state.config.sourceLanguage = value;
      state.config.autoDetectSource = value === 'auto';
    } else {
      setPath(state.config, path, value);
    }
    writeJSON(STORAGE_KEYS.config, state.config);
    emit();
  },

  setOutputFlag(field, value) {
    if (field === 'subtitles') state.config.subtitlesEnabled = value;
    if (field === 'dubbing') state.config.dubbingEnabled = value;
    state.config.mode = deriveMode(
      state.config.subtitlesEnabled,
      state.config.dubbingEnabled
    );
    writeJSON(STORAGE_KEYS.config, state.config);
    emit();
  },

  resetConfig() {
    state.config = clone(DEFAULT_CONFIG);
    writeJSON(STORAGE_KEYS.config, state.config);
    state.notice = { kind: 'info', text: 'Translation configuration reset to defaults.' };
    emit();
  },

  testAudio() {
    state.notice = {
      kind: 'error',
      text: 'Test audio unavailable: no audio input or output backend is connected in this build. Nothing was played.'
    };
    emit();
    return { ok: false };
  },

  /* Engine --------------------------------------------------------- */

  startTranslation() {
    const problem = validateStart();
    if (problem) {
      state.engine.error = problem;
      state.notice = { kind: 'error', text: problem };
      emit();
      return { ok: false, error: problem };
    }
    if (ticker) stopTicker();
    scriptCursor = 0;
    state.engine = {
      phase: 'running',
      startedAt: Date.now(),
      segments: [],
      error: null
    };
    state.correction = null;
    state.notice = {
      kind: 'info',
      text: `Demo translation started for ${state.activeGame.title}. Fixture subtitles only — no audio is captured and no backend is connected.`
    };
    pushDemoSegment();
    startTicker();
    return { ok: true };
  },

  pauseTranslation() {
    if (state.engine.phase !== 'running') return { ok: false };
    stopTicker();
    state.engine.phase = 'paused';
    state.notice = {
      kind: 'info',
      text: 'Translation paused. Resume when you are ready to continue.'
    };
    emit();
    return { ok: true };
  },

  resumeTranslation() {
    if (state.engine.phase !== 'paused') return { ok: false };
    state.engine.phase = 'running';
    startTicker();
    state.notice = {
      kind: 'info',
      text: 'Translation resumed in demo mode: fixture subtitles only.'
    };
    emit();
    return { ok: true };
  },

  stopTranslation() {
    if (state.engine.phase === 'idle') return { ok: false };
    endSession();
    state.notice = {
      kind: 'info',
      text: 'Translation stopped. The session summary is available on Home.'
    };
    emit();
    return { ok: true };
  },

  addDemoSegment() {
    if (state.engine.phase === 'idle') return { ok: false };
    pushDemoSegment();
    return { ok: true };
  },

  /* Live Studio ---------------------------------------------------- */

  setStudioTool(toolId) {
    state.studioTool = state.studioTool === toolId ? null : toolId;
    emit();
  },

  closeStudioTool() {
    state.studioTool = null;
    emit();
  },

  startCorrection(segmentId, currentTranslation) {
    state.correction = { segmentId, text: currentTranslation || '', error: null };
    emit();
  },

  setCorrectionText(text) {
    if (!state.correction) return;
    state.correction.text = text;
    state.correction.error = null;
    emit();
  },

  saveCorrection() {
    if (!state.correction) return { ok: false };
    const text = state.correction.text.trim();
    if (!text) {
      state.correction.error = 'A correction cannot be empty.';
      emit();
      return { ok: false };
    }
    const segmentId = state.correction.segmentId;
    state.engine.segments = state.engine.segments.map((segment) =>
      segment.id === segmentId
        ? {
            ...segment,
            translation: text,
            translationStatus: 'corrected',
            corrected: true
          }
        : segment
    );
    state.correction = null;
    state.notice = {
      kind: 'info',
      text: 'Correction saved locally for this segment. It is not sent to any translation service.'
    };
    emit();
    return { ok: true };
  },

  cancelCorrection() {
    state.correction = null;
    emit();
  },

  previewVoice() {
    state.notice = {
      kind: 'error',
      text: 'Voice preview unavailable: no text-to-speech backend is connected. No audio was generated.'
    };
    emit();
    return { ok: false };
  },

  setImage(target, payload) {
    const bucket = target === 'exploration' ? state.exploration : state.scan;
    if (payload && payload.error) {
      bucket.error = payload.error;
      emit();
      return;
    }
    bucket.image = { name: payload.name, url: payload.url };
    bucket.error = null;
    bucket.result = null;
    emit();
  },

  clearImage(target) {
    const bucket = target === 'exploration' ? state.exploration : state.scan;
    bucket.image = null;
    bucket.result = null;
    bucket.error = null;
    emit();
  },

  setScanQuestion(question) {
    state.scan.question = question;
    state.scan.questionError = null;
    emit();
  },

  runScan() {
    if (!state.scan.image) {
      state.scan.error = 'Add a screenshot before scanning.';
      emit();
      return { ok: false };
    }
    state.scan.error = null;
    state.scan.result = aiServiceResult('scan');
    emit();
    return { ok: true };
  },

  runExploration() {
    if (!state.exploration.image) {
      state.exploration.error = 'Add a map or screenshot before analysing.';
      emit();
      return { ok: false };
    }
    state.exploration.error = null;
    state.exploration.result = aiServiceResult('exploration');
    emit();
    return { ok: true };
  },

  setBrainQuery(query) {
    state.brain.query = query;
    state.brain.error = null;
    emit();
  },

  askBrain() {
    const query = state.brain.query.trim();
    if (!query) {
      state.brain.error = 'Type a question about the game first.';
      emit();
      return { ok: false };
    }
    state.brain.result = brainSearch(query);
    state.brain.error = null;
    emit();
    return { ok: true };
  },

  askQuest() {
    const question = state.quest.question.trim();
    if (!question) {
      state.quest.error = 'Type a question about the quest first.';
      emit();
      return { ok: false };
    }
    state.quest.answer = askAI({ question, kind: 'quest' });
    state.quest.error = null;
    emit();
    return { ok: true };
  },

  setQuestQuestion(question) {
    state.quest.question = question;
    state.quest.error = null;
    emit();
  },

  askEnemy() {
    const question = state.enemy.question.trim();
    if (!question) {
      state.enemy.error = 'Type a question about this enemy first.';
      emit();
      return { ok: false };
    }
    state.enemy.answer = askAI({ question, kind: 'enemy' });
    state.enemy.error = null;
    emit();
    return { ok: true };
  },

  setEnemyQuestion(question) {
    state.enemy.question = question;
    state.enemy.error = null;
    emit();
  },

  setSpoilerLevel(level) {
    state.spoilerLevel = level;
    emit();
  },

  setCompanionField(field, value) {
    state.companion[field] = value;
    emit();
  },

  setCompanionDraft(text) {
    state.companion.draft = text;
    state.companion.error = null;
    emit();
  },

  sendCompanionMessage() {
    const message = state.companion.draft.trim();
    if (!message) {
      state.companion.error = 'Type a message for the companion first.';
      emit();
      return { ok: false };
    }
    const history = [
      ...state.companion.messages,
      { role: 'user', text: message, source: 'local' },
      companionReply({
        message,
        personality: state.companion.personality,
        style: state.companion.style,
        gameTitle: state.activeGame ? state.activeGame.title : null
      })
    ];
    state.companion.messages = history;
    state.companion.draft = '';
    state.companion.error = null;
    emit();
    return { ok: true };
  },

  clearCompanion() {
    state.companion.messages = [];
    state.companion.draft = '';
    state.companion.error = null;
    emit();
  },

  addCoopMember() {
    const draft = state.coop.draft;
    const name = draft.name.trim();
    if (!name) {
      draft.error = 'Enter a team member name.';
      emit();
      return { ok: false };
    }
    state.coop.members = [
      ...state.coop.members,
      { id: `member-${Date.now()}`, name, role: draft.role, language: draft.language }
    ];
    state.coop.draft = { name: '', role: draft.role, language: draft.language, error: null };
    emit();
    return { ok: true };
  },

  setCoopDraftField(field, value) {
    state.coop.draft[field] = value;
    if (field === 'name') state.coop.draft.error = null;
    emit();
  },

  removeCoopMember(id) {
    state.coop.members = state.coop.members.filter((member) => member.id !== id);
    emit();
  },

  setCoopField(field, value) {
    state.coop[field] = value;
    emit();
  },

  setCoopChatText(text) {
    state.coop.chat.text = text;
    state.coop.chat.error = null;
    emit();
  },

  translateChat() {
    const text = state.coop.chat.text.trim();
    if (!text) {
      state.coop.chat.error = 'Type a chat message to translate.';
      emit();
      return { ok: false };
    }
    state.coop.chat.result = {
      source: 'unsupported',
      body: 'Chat translation is unavailable: no translation backend is connected.',
      items: [`Message kept as-is: “${text}”`]
    };
    state.coop.chat.error = null;
    emit();
    return { ok: true };
  },

  /* Multi-device relay --------------------------------------------- */

  setRelayField(path, value) {
    setPath(state.relay, path, value);
    state.relay.error = null;
    persistRelay();
    emit();
  },

  setRelayDraftField(field, value) {
    state.relay.draft[field] = value;
    if (field === 'name') state.relay.draft.error = null;
    emit();
  },

  addRelayDevice() {
    const draft = state.relay.draft;
    const name = draft.name.trim();
    if (!name) {
      draft.error = 'Enter a name for the receiving display.';
      emit();
      return { ok: false };
    }
    state.relay.devices = [
      ...state.relay.devices,
      { id: `display-${Date.now()}`, name, role: draft.role }
    ];
    state.relay.draft = { name: '', role: draft.role, error: null };
    persistRelay();
    state.notice = {
      kind: 'info',
      text: `${name} saved as a receiving display. It cannot receive subtitles until a relay server runs on your network.`
    };
    emit();
    return { ok: true };
  },

  removeRelayDevice(id) {
    const device = state.relay.devices.find((entry) => entry.id === id);
    state.relay.devices = state.relay.devices.filter((entry) => entry.id !== id);
    persistRelay();
    state.notice = device
      ? { kind: 'info', text: `${device.name} removed from the receiving displays.` }
      : null;
    emit();
  },

  testRelay() {
    const address = String(state.relay.address || '').trim();
    if (!address) {
      state.relay.error = 'Enter the relay server address first.';
      emit();
      return { ok: false };
    }
    state.relay.error = null;
    state.relay.status = 'Error';
    state.notice = {
      kind: 'error',
      text: `No relay server answered at ${address}. This web build cannot host one: run the relay app on a computer on the same network. Nothing was sent.`
    };
    emit();
    return { ok: false };
  },

  /* Full-screen subtitle display ------------------------------------ */

  /**
   * The translation shown directly over the app window. A browser page cannot
   * cover another application, so this fills the app (and the screen when the
   * browser grants fullscreen) instead of drawing over a console game.
   */
  openOverlayDisplay() {
    state.overlay.open = true;
    // Opens as a clean subtitle display; the controls stay behind one button, so
    // the cue always has the full height.
    state.overlay.controlsVisible = false;
    state.overlay.error = null;
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (typeof root.requestFullscreen === 'function') {
        const request = root.requestFullscreen();
        if (request && typeof request.catch === 'function') {
          request.catch(() => {
            // Reported inside the display itself, not as a page notice that would
            // sit behind it.
            state.overlay.error =
              'Fullscreen was refused by this browser. The subtitle display fills the app window instead.';
            emit();
          });
        }
      } else {
        state.overlay.error =
          'Fullscreen is not available in this browser. The subtitle display fills the app window instead.';
      }
    }
    emit();
    return { ok: true };
  },

  closeOverlayDisplay() {
    state.overlay.open = false;
    state.overlay.error = null;
    if (
      typeof document !== 'undefined' &&
      document.fullscreenElement &&
      typeof document.exitFullscreen === 'function'
    ) {
      const exit = document.exitFullscreen();
      if (exit && typeof exit.catch === 'function') exit.catch(() => {});
    }
    emit();
    return { ok: true };
  },

  setOverlayDisplayField(path, value) {
    setPath(state.overlay, path, value);
    persistOverlayDisplay();
    emit();
  },

  toggleOverlayDisplayControls() {
    state.overlay.controlsVisible = !state.overlay.controlsVisible;
    emit();
  },

  /* Personal dictionary ------------------------------------------- */

  setDictionaryDraft(field, value) {
    state.dictionaryDraft[field] = value;
    if (field === 'term') state.dictionaryDraft.error = null;
    emit();
  },

  addDictionaryTerm() {
    const draft = state.dictionaryDraft;
    const term = draft.term.trim();
    if (!term) {
      draft.error = 'Enter a term to save it.';
      emit();
      return { ok: false };
    }
    const duplicate = state.dictionary.some(
      (entry) => entry.term.trim().toLowerCase() === term.toLowerCase()
    );
    if (duplicate) {
      draft.error = 'That term is already in your dictionary.';
      emit();
      return { ok: false };
    }
    state.dictionary = [
      { id: `term-${Date.now()}`, term, note: draft.note.trim(), custom: true },
      ...state.dictionary
    ];
    state.dictionaryDraft = { term: '', note: '', error: null };
    writeJSON(STORAGE_KEYS.dictionary, state.dictionary);
    emit();
    return { ok: true };
  },

  removeDictionaryTerm(id) {
    state.dictionary = state.dictionary.filter((entry) => entry.id !== id);
    writeJSON(STORAGE_KEYS.dictionary, state.dictionary);
    emit();
  },

  clearDictionary() {
    state.dictionary = [];
    writeJSON(STORAGE_KEYS.dictionary, state.dictionary);
    state.notice = {
      kind: 'info',
      text: 'Personal game dictionary cleared. Built-in demo entries were removed too.'
    };
    emit();
  },

  /* Settings ------------------------------------------------------- */

  setSettingsField(path, value) {
    if (!state.settingsDraft) state.settingsDraft = clone(state.settings);
    setPath(state.settingsDraft, path, value);
    if (path === 'general.appLanguage') applyDocumentLanguage(value);
    state.settingsErrors = validateSettings(state.settingsDraft);
    emit();
  },

  saveSettings() {
    const draft = state.settingsDraft || clone(state.settings);
    const errors = validateSettings(draft);
    state.settingsErrors = errors;
    if (Object.keys(errors).length) {
      state.notice = { kind: 'error', text: 'Fix the highlighted settings before saving.' };
      emit();
      return { ok: false };
    }

    const previous = state.settings;
    const applied = [];

    // Only preferences you actually changed are pushed into the live
    // translation configuration, so saving an unrelated field keeps the target
    // language chosen on Home.
    if (draft.general.defaultTargetLanguage !== previous.general.defaultTargetLanguage) {
      state.config.targetLanguage = draft.general.defaultTargetLanguage;
      applied.push(`target language → ${languageLabel(draft.general.defaultTargetLanguage)}`);
    }
    if (draft.audio.voicePreferences !== previous.audio.voicePreferences) {
      state.config.voiceId = draft.audio.voicePreferences;
      applied.push('voice preference');
    }
    const subtitleChanged =
      draft.subtitles.fontSize !== previous.subtitles.fontSize ||
      draft.subtitles.position !== previous.subtitles.position ||
      draft.subtitles.showOriginal !== previous.subtitles.showOriginal ||
      draft.subtitles.showTranslation !== previous.subtitles.showTranslation;
    if (subtitleChanged) {
      state.config.subtitlePrefs = {
        fontSize: draft.subtitles.fontSize,
        position: draft.subtitles.position,
        showOriginal: draft.subtitles.showOriginal,
        showTranslation: draft.subtitles.showTranslation
      };
      applied.push('subtitle preferences');
    }

    state.settings = clone(draft);
    state.settingsDraft = null;
    syncDocumentLanguage();
    writeJSON(STORAGE_KEYS.settings, state.settings);
    writeJSON(STORAGE_KEYS.config, state.config);
    state.notice = {
      kind: 'info',
      text: applied.length
        ? `Settings saved. Applied to the translation setup: ${applied.join(', ')}.`
        : 'Settings saved on this device.'
    };
    emit();
    return { ok: true };
  },

  cancelSettings() {
    state.settingsDraft = null;
    state.settingsErrors = {};
    syncDocumentLanguage();
    emit();
    return { ok: true };
  },

  resetSettings() {
    state.settingsDraft = clone(DEFAULT_SETTINGS);
    state.settingsErrors = {};
    applyDocumentLanguage(state.settingsDraft.general.appLanguage);
    state.notice = {
      kind: 'info',
      text: 'Draft reset to defaults. Save to apply it.'
    };
    emit();
  },

  deleteHistory() {
    state.sessions = [];
    state.resumeContext = null;
    try {
      window.localStorage.removeItem(STORAGE_KEYS.sessions);
    } catch (error) {
      /* storage may be unavailable; state is cleared either way */
    }
    state.notice = { kind: 'info', text: 'Local session history deleted.' };
    emit();
    return { ok: true };
  },

  resumeSession(sessionId) {
    const session = state.sessions.find((entry) => entry.id === sessionId);
    if (!session) {
      state.notice = { kind: 'error', text: 'That session is no longer in your history.' };
      emit();
      return { ok: false };
    }
    state.resumeContext = session;
    const game = findGame(session.gameId);
    if (game) {
      state.activeGame = normalizeActiveGame({
        ...clone(game),
        platform: session.platform || game.platform
      });
      persistGameState();
    }
    const storedSegments = Array.isArray(session.segments) ? session.segments : [];
    state.engine = {
      phase: 'stopped',
      startedAt: null,
      segments: storedSegments.map((segment) => ({ ...segment })),
      error: null
    };
    state.correction = null;
    state.notice = {
      kind: 'info',
      text: storedSegments.length
        ? `Resumed context from ${new Date(session.startedAt).toLocaleString()}. ${storedSegments.length} stored dialogue segment(s) restored; translation is not running.`
        : `Resumed context from ${new Date(session.startedAt).toLocaleString()}. This session stored no dialogue segments (it was recorded before dialogue snapshots), so the panel stays empty until you start again.`
    };
    emit();
    return { ok: true };
  }
};

/* ------------------------------------------------------------------ */
/* Helpers shared with views                                            */
/* ------------------------------------------------------------------ */

export function validateSettings(draft) {
  const errors = {};
  if (!draft.general.defaultTargetLanguage) {
    errors['general.defaultTargetLanguage'] = 'Choose a default translation language.';
  }
  const shortcutFields = [
    ['startStop', 'Start/stop translation'],
    ['pauseResume', 'Pause/resume translation'],
    ['toggleOverlay', 'Show/hide overlay'],
    ['openCompanion', 'Open AI companion'],
    ['screenshot', 'Take screenshot'],
    ['openStudio', 'Open Live Studio']
  ];
  const seen = new Map();
  for (const [field, label] of shortcutFields) {
    const value = String(draft.shortcuts[field] || '').trim();
    const path = `shortcuts.${field}`;
    if (!value) {
      errors[path] = `${label} needs a shortcut.`;
      continue;
    }
    const key = value.toLowerCase();
    if (seen.has(key)) {
      errors[path] = `“${value}” is already used by ${seen.get(key)}.`;
    } else {
      seen.set(key, label);
    }
  }
  return errors;
}

export function enginePhaseLabel(phase) {
  if (phase === 'running') return 'Running';
  if (phase === 'paused') return 'Paused';
  if (phase === 'stopped') return 'Stopped';
  return 'Idle';
}

export function demoTranslationAvailable(targetLanguage) {
  return DEMO_FIXTURE_TARGETS.includes(targetLanguage);
}
