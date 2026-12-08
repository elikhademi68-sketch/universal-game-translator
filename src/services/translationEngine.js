/**
 * Translation engine boundary.
 *
 * This module describes what the product can honestly report about capture and
 * translation. Every capability below is false in this build: there is no audio
 * capture, no speech recognition, no speech synthesis, no overlay window and no
 * translation backend. The status table in the UI is generated from here.
 */
import { languageLabel } from '../data/catalog.js';

export const ENGINE_CAPABILITIES = {
  gameIntegration: false,
  audioCapture: false,
  audioOutput: false,
  speechRecognition: false,
  textToSpeech: false,
  subtitleOverlayWindow: false,
  translationBackend: false,
  latencyMeasurement: false
};

const CAPABILITY_NOTES = {
  gameIntegration: 'No game API is connected. The selected game is a reference profile.',
  audioCapture: 'No audio capture backend is connected in this build.',
  audioOutput: 'No loopback or output capture backend is connected.',
  speechRecognition: 'Speech recognition needs an audio source; none is available.',
  textToSpeech: 'AI voice generation requires a speech backend; none is connected.',
  subtitleOverlayWindow: 'Subtitles render inside Live Studio only. There is no overlay window.',
  translationBackend: 'Demo mode shows fixture subtitles. No translation service is connected.',
  latencyMeasurement: 'Latency cannot be measured without a translation backend.'
};

/**
 * Structured engine status. Labels stay inside the small set the product uses:
 * Ready, Running, Paused, Error, Unsupported.
 */
export function describeEngine(state) {
  const { engine, activeGame, config } = state;
  const running = engine.phase === 'running';
  const paused = engine.phase === 'paused';
  const online = typeof navigator === 'undefined' ? true : navigator.onLine;

  const engineStatus = running ? 'Running' : paused ? 'Paused' : 'Ready';

  return [
    {
      id: 'game-detection',
      label: 'Game detection',
      status: activeGame ? 'Ready' : 'Unsupported',
      source: activeGame ? 'reference' : 'unsupported',
      detail: activeGame
        ? `${activeGame.title} selected manually. ${CAPABILITY_NOTES.gameIntegration}`
        : 'No game selected. Detection needs a game integration, which is not connected.'
    },
    {
      id: 'audio-input',
      label: 'Audio input',
      status: 'Unsupported',
      source: 'unsupported',
      detail: CAPABILITY_NOTES.audioCapture
    },
    {
      id: 'audio-output',
      label: 'Audio output',
      status: 'Unsupported',
      source: 'unsupported',
      detail: CAPABILITY_NOTES.audioOutput
    },
    {
      id: 'translation-engine',
      label: 'Translation engine',
      status: engineStatus,
      source: 'demo',
      detail: `${CAPABILITY_NOTES.translationBackend} Current target: ${languageLabel(config.targetLanguage)}.`
    },
    {
      id: 'speech-recognition',
      label: 'Speech recognition',
      status: 'Unsupported',
      source: 'unsupported',
      detail: CAPABILITY_NOTES.speechRecognition
    },
    {
      id: 'text-to-speech',
      label: 'Text-to-speech',
      status: 'Unsupported',
      source: 'unsupported',
      detail: CAPABILITY_NOTES.textToSpeech
    },
    {
      id: 'subtitle-engine',
      label: 'Subtitle engine',
      status: running || paused ? 'Running' : 'Ready',
      source: 'local',
      detail: 'Translated subtitles render in the app. No overlay window is created.'
    },
    {
      id: 'network',
      label: 'Network',
      status: online ? 'Ready' : 'Error',
      source: online ? 'local' : 'unsupported',
      detail: online
        ? 'Online, but no backend endpoint is configured for this product.'
        : 'The device is offline. Demo fixtures still work locally.'
    },
    {
      id: 'latency',
      label: 'Current translation latency',
      status: 'Unsupported',
      source: 'unsupported',
      value: '—',
      detail: CAPABILITY_NOTES.latencyMeasurement
    }
  ];
}

export function engineHeadline(state) {
  const phase = state.engine.phase;
  if (phase === 'running') return { status: 'Running', source: 'demo', detail: 'Demo fixtures' };
  if (phase === 'paused') return { status: 'Paused', source: 'demo', detail: 'Demo fixtures' };
  if (phase === 'stopped') return { status: 'Ready', source: 'local', detail: 'Session stopped' };
  return { status: 'Ready', source: null, detail: 'Not started' };
}

export function validateStartInput(state) {
  if (!state.activeGame) return 'Select a game before starting translation.';
  const { config } = state;
  if (config.sourceLanguage !== 'auto' && config.sourceLanguage === config.targetLanguage) {
    return 'Source and target languages must be different.';
  }
  if (!config.subtitlesEnabled && !config.dubbingEnabled && config.mode !== 'text') {
    return 'Enable at least one output: subtitles, AI dubbing or text mode.';
  }
  return null;
}
