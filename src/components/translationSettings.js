/** Reusable translation setup form (Home). Also used for the journey from Home. */
import { h, block, badge } from './dom.js';
import {
  button,
  buttonRow,
  checkboxField,
  rangeField,
  selectField
} from './formControls.js';
import { languageSelector, modeSelector } from './selectors.js';
import {
  DEMO_FIXTURE_TARGETS,
  SPOILER_LEVELS,
  SUBTITLE_POSITIONS,
  FONT_SIZES,
  VOICES,
  languageLabel
} from '../data/catalog.js';

export function createTranslationSettings({ state, actions, navigate }) {
  const { config } = state;
  const running = state.engine.phase === 'running';
  const paused = state.engine.phase === 'paused';
  const active = running || paused;
  const sameLanguage =
    config.sourceLanguage !== 'auto' && config.sourceLanguage === config.targetLanguage;
  const startProblem = !state.activeGame
    ? 'Select a game above before starting translation.'
    : sameLanguage
      ? 'Source and target languages must be different.'
      : null;
  const fixturesAvailable = DEMO_FIXTURE_TARGETS.includes(config.targetLanguage);

  const fieldset = (legend, ...children) =>
    h('fieldset', { class: 'fieldset' }, h('legend', {}, legend), ...children);

  return block(
    'Translation setup',
    'These preferences define what the demo engine will show. Nothing is sent to a translation service.',
    h(
      'p',
      { class: 'muted' },
      state.activeGame
        ? `Active game: ${state.activeGame.title}`
        : 'No game selected yet — game selection is required.'
    ),
    h(
      'p',
      { class: 'muted' },
      `Languages: ${
        config.sourceLanguage === 'auto' ? 'Auto-detect' : languageLabel(config.sourceLanguage)
      } → ${languageLabel(config.targetLanguage)}`
    ),
    fieldset(
      'Languages',
      languageSelector({
        id: 'config-source-language',
        label: 'Source language',
        value: config.sourceLanguage,
        allowAuto: true,
        onChange: (value) => actions.setConfigField('sourceLanguage', value)
      }),
      checkboxField({
        id: 'config-auto-detect',
        label: 'Automatic source-language detection',
        checked: config.autoDetectSource,
        hint: 'Detection needs speech recognition, which is not connected. Demo dialogue is treated as English.',
        onChange: (checked) => actions.setConfigField('autoDetectSource', checked)
      }),
      languageSelector({
        id: 'config-target-language',
        label: 'Target language',
        value: config.targetLanguage,
        required: true,
        error: sameLanguage ? 'Target must differ from the source language.' : null,
        onChange: (value) => actions.setConfigField('targetLanguage', value)
      }),
      fixturesAvailable
        ? null
        : h(
            'p',
            { class: 'demo-note' },
            badge('Demo', 'demo'),
            h(
              'span',
              {},
              'Demo translations exist for Persian only. Other target languages show an unavailable state instead of invented text.'
            )
          )
    ),
    fieldset('Translation mode', modeSelector({ value: config.mode, onChange: (value) => actions.setConfigField('mode', value) })),
    fieldset(
      'Output',
      checkboxField({
        id: 'config-subtitles',
        label: 'Translated subtitles',
        checked: config.subtitlesEnabled,
        onChange: (checked) => actions.setOutputFlag('subtitles', checked)
      }),
      checkboxField({
        id: 'config-dubbing',
        label: 'AI dubbing (generated voice)',
        checked: config.dubbingEnabled,
        hint: 'No speech synthesis backend is connected, so no generated audio is produced.',
        onChange: (checked) => actions.setOutputFlag('dubbing', checked)
      }),
      selectField({
        id: 'config-voice',
        label: 'Voice selection',
        value: config.voiceId,
        options: VOICES.map((voice) => ({ value: voice.id, label: voice.label })),
        onChange: (value) => actions.setConfigField('voiceId', value)
      })
    ),
    fieldset(
      'Audio balance',
      rangeField({
        id: 'config-original-volume',
        label: 'Original audio volume',
        value: config.originalVolume,
        onInput: (value) => actions.setConfigField('originalVolume', value)
      }),
      rangeField({
        id: 'config-translated-volume',
        label: 'Translated audio volume',
        value: config.translatedVolume,
        onInput: (value) => actions.setConfigField('translatedVolume', value)
      })
    ),
    fieldset(
      'Subtitle display',
      selectField({
        id: 'config-subtitle-font',
        label: 'Subtitle font size',
        value: config.subtitlePrefs.fontSize,
        options: FONT_SIZES.map((size) => ({ value: size.id, label: size.label })),
        onChange: (value) => actions.setConfigField('subtitlePrefs.fontSize', value)
      }),
      selectField({
        id: 'config-subtitle-position',
        label: 'Subtitle position',
        value: config.subtitlePrefs.position,
        options: SUBTITLE_POSITIONS.map((position) => ({
          value: position.id,
          label: position.label
        })),
        onChange: (value) => actions.setConfigField('subtitlePrefs.position', value)
      }),
      checkboxField({
        id: 'config-show-original',
        label: 'Show original dialogue',
        checked: config.subtitlePrefs.showOriginal,
        onChange: (checked) => actions.setConfigField('subtitlePrefs.showOriginal', checked)
      }),
      checkboxField({
        id: 'config-show-translation',
        label: 'Show translated dialogue',
        checked: config.subtitlePrefs.showTranslation,
        onChange: (checked) => actions.setConfigField('subtitlePrefs.showTranslation', checked)
      })
    ),
    startProblem ? h('p', { class: 'error', role: 'alert' }, startProblem) : null,
    buttonRow([
      button({
        label: 'Start translation',
        variant: 'primary',
        disabled: active || Boolean(startProblem),
        onClick: () => {
          const result = actions.startTranslation();
          if (result.ok) navigate('studio');
        }
      }),
      button({
        label: running ? 'Pause translation' : 'Resume translation',
        disabled: !running && !paused,
        onClick: () => {
          if (running) actions.pauseTranslation();
          else actions.resumeTranslation();
        }
      }),
      button({
        label: 'Stop translation',
        disabled: !active,
        onClick: () => actions.stopTranslation()
      }),
      button({ label: 'Test audio', onClick: () => actions.testAudio() }),
      button({ label: 'Reset configuration', onClick: () => actions.resetConfig() })
    ]),
    h(
      'p',
      { class: 'hint' },
      `Spoiler level for this session: ${SPOILER_LEVELS.find((level) => level.id === state.spoilerLevel)?.label}. Change it under AI Game Intelligence below.`
    )
  );
}
