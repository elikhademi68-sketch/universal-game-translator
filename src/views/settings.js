/** SETTINGS — one page with grouped preference sections. */
import { h, block, fieldsetBlock, sourceBadge } from '../components/dom.js';
import {
  button,
  buttonRow,
  checkboxField,
  selectField,
  textField,
  formActions
} from '../components/formControls.js';
import { platformSelector } from '../components/selectors.js';
import { confirmationDialog, noticeBar } from '../components/panels.js';
import {
  LANGUAGES,
  SUBTITLE_POSITIONS,
  FONT_SIZES,
  VOICES,
  languageDirection,
  ACCOUNT_LINKS
} from '../data/catalog.js';

function optionList(values) {
  return values.map((value) => ({ value, label: value }));
}

const INPUT_DEVICES = [
  { value: 'system-audio', label: 'System audio (loopback)' },
  { value: 'microphone', label: 'Microphone' },
  { value: 'application-mix', label: 'Application mix' }
];

const OUTPUT_DEVICES = [
  { value: 'speakers', label: 'Speakers' },
  { value: 'headphones', label: 'Headphones' },
  { value: 'virtual-output', label: 'Virtual output device' }
];

const MICROPHONES = [
  { value: 'none', label: 'None' },
  { value: 'default-microphone', label: 'Default microphone' }
];

const SPEAKERS = [
  { value: 'none', label: 'None' },
  { value: 'default-speaker', label: 'Default speaker' }
];

const CAPTURE_MODES = [
  { value: 'loopback', label: 'Game output loopback' },
  { value: 'microphone-only', label: 'Microphone only' },
  { value: 'mixed', label: 'Game output + microphone' }
];

const STARTUP_BEHAVIORS = [
  { value: 'home', label: 'Open Home' },
  { value: 'studio', label: 'Open Live Studio' },
  { value: 'resume', label: 'Resume last session' }
];

const QUALITY_OPTIONS = [
  { value: 'high', label: 'High quality' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'low', label: 'Fastest / lowest quality' }
];

const RESOURCE_OPTIONS = [
  { value: 'low', label: 'Low resource usage' },
  { value: 'medium', label: 'Medium resource usage' },
  { value: 'high', label: 'High resource usage' }
];

const RETENTION_OPTIONS = [
  { value: '7-days', label: 'Keep 7 days' },
  { value: '30-days', label: 'Keep 30 days' },
  { value: '90-days', label: 'Keep 90 days' },
  { value: 'forever', label: 'Keep until deleted' }
];

const OVERLAY_POSITIONS = [
  { value: 'top-left', label: 'Top left' },
  { value: 'top-right', label: 'Top right' },
  { value: 'bottom-left', label: 'Bottom left' },
  { value: 'bottom-right', label: 'Bottom right' }
];

const OVERLAY_VISIBILITY = [
  { value: 'always', label: 'Always visible' },
  { value: 'while-translating', label: 'While translating' },
  { value: 'hidden', label: 'Hidden' }
];

const SHORTCUT_FIELDS = [
  ['startStop', 'Start/stop translation'],
  ['pauseResume', 'Pause/resume translation'],
  ['toggleOverlay', 'Show/hide overlay'],
  ['openCompanion', 'Open AI companion'],
  ['screenshot', 'Take screenshot'],
  ['openStudio', 'Open Live Studio']
];

export function renderSettings(app) {
  const { state, actions, navigate } = app;
  const draft = state.settingsDraft || state.settings;
  const errors = state.settingsErrors || {};
  const blockingErrors = Object.keys(errors).length > 0;

  const set = (path) => (value) => actions.setSettingsField(path, value);
  const errorFor = (path) => errors[path] || null;

  const general = fieldsetBlock(
    'General',
    h(
      'p',
      { class: 'hint' },
      `Current translation target on Home: ${
        LANGUAGES.find((language) => language.code === state.config.targetLanguage)?.label ||
        state.config.targetLanguage
      }.`
    ),
    h(
      'p',
      { class: 'hint' },
      `Interface direction: ${languageDirection(draft.general.appLanguage).toUpperCase()} — Persian and Arabic switch the whole shell to RTL.`
    ),
    selectField({
      id: 'settings-app-language',
      label: 'Application language',
      value: draft.general.appLanguage,
      options: LANGUAGES.map((language) => ({
        value: language.code,
        label: language.label
      })),
      hint: 'Applied to the interface direction immediately. The interface copy in this build is English.',
      onChange: set('general.appLanguage')
    }),
    selectField({
      id: 'settings-default-target',
      label: 'Default translation language',
      value: draft.general.defaultTargetLanguage,
      required: true,
      error: errorFor('general.defaultTargetLanguage'),
      hint: 'Applied to the translation configuration when you save.',
      options: LANGUAGES.map((language) => ({
        value: language.code,
        label: language.label
      })),
      onChange: set('general.defaultTargetLanguage')
    }),
    selectField({
      id: 'settings-startup',
      label: 'Startup behaviour',
      value: draft.general.startupBehavior,
      options: STARTUP_BEHAVIORS,
      onChange: set('general.startupBehavior')
    }),
    platformSelector({
      id: 'settings-default-platform',
      label: 'Default game platform',
      value: draft.general.defaultPlatform,
      onChange: set('general.defaultPlatform')
    })
  );

  const audio = fieldsetBlock(
    'Audio',
    selectField({
      id: 'settings-input-device',
      label: 'Input device',
      value: draft.audio.inputDevice,
      options: INPUT_DEVICES,
      onChange: set('audio.inputDevice')
    }),
    selectField({
      id: 'settings-output-device',
      label: 'Output device',
      value: draft.audio.outputDevice,
      options: OUTPUT_DEVICES,
      onChange: set('audio.outputDevice')
    }),
    selectField({
      id: 'settings-microphone',
      label: 'Microphone',
      value: draft.audio.microphone,
      options: MICROPHONES,
      onChange: set('audio.microphone')
    }),
    selectField({
      id: 'settings-speaker',
      label: 'Speaker',
      value: draft.audio.speaker,
      options: SPEAKERS,
      onChange: set('audio.speaker')
    }),
    selectField({
      id: 'settings-capture',
      label: 'Audio capture source',
      value: draft.audio.captureMode,
      options: CAPTURE_MODES,
      hint: 'Saved as a preference. No capture backend is connected in this build.',
      onChange: set('audio.captureMode')
    }),
    selectField({
      id: 'settings-voice-preferences',
      label: 'Voice preferences',
      value: draft.audio.voicePreferences,
      options: VOICES.map((voice) => ({ value: voice.id, label: voice.label })),
      onChange: set('audio.voicePreferences')
    })
  );

  const subtitles = fieldsetBlock(
    'Subtitles',
    selectField({
      id: 'settings-subtitle-language',
      label: 'Default subtitle language',
      value: draft.subtitles.defaultLanguage,
      options: LANGUAGES.map((language) => ({
        value: language.code,
        label: language.label
      })),
      onChange: set('subtitles.defaultLanguage')
    }),
    selectField({
      id: 'settings-subtitle-font-size',
      label: 'Font size preference',
      value: draft.subtitles.fontSize,
      options: FONT_SIZES.map((size) => ({ value: size.id, label: size.label })),
      onChange: set('subtitles.fontSize')
    }),
    selectField({
      id: 'settings-subtitle-position',
      label: 'Subtitle position',
      value: draft.subtitles.position,
      options: SUBTITLE_POSITIONS.map((position) => ({
        value: position.id,
        label: position.label
      })),
      onChange: set('subtitles.position')
    }),
    checkboxField({
      id: 'settings-subtitle-original',
      label: 'Show original text',
      checked: draft.subtitles.showOriginal,
      onChange: set('subtitles.showOriginal')
    }),
    checkboxField({
      id: 'settings-subtitle-translation',
      label: 'Show translated text',
      checked: draft.subtitles.showTranslation,
      onChange: set('subtitles.showTranslation')
    })
  );

  const overlay = fieldsetBlock(
    'Overlay',
    checkboxField({
      id: 'settings-overlay-enabled',
      label: 'Enable subtitle overlay',
      checked: draft.overlay.enabled,
      hint: 'The desktop overlay window is not implemented in this web build. Live Studio → "Full-screen subtitles" shows the same subtitles over the app; the preference is stored for the desktop app.',
      onChange: set('overlay.enabled')
    }),
    selectField({
      id: 'settings-overlay-position',
      label: 'Overlay position',
      value: draft.overlay.position,
      options: OVERLAY_POSITIONS,
      onChange: set('overlay.position')
    }),
    selectField({
      id: 'settings-overlay-visibility',
      label: 'Overlay visibility',
      value: draft.overlay.visibility,
      options: OVERLAY_VISIBILITY,
      onChange: set('overlay.visibility')
    }),
    textField({
      id: 'settings-overlay-hotkey',
      label: 'Overlay hotkey',
      value: draft.overlay.hotkey,
      placeholder: 'Alt+T',
      hint: 'Recorded as a preference; global shortcuts need the desktop build.',
      onChange: set('overlay.hotkey')
    }),
    checkboxField({
      id: 'settings-overlay-on-top',
      label: 'Always on top',
      checked: draft.overlay.alwaysOnTop,
      onChange: set('overlay.alwaysOnTop')
    })
  );

  const shortcuts = fieldsetBlock(
    'Shortcuts',
    SHORTCUT_FIELDS.map(([field, label]) =>
      textField({
        id: `settings-shortcut-${field}`,
        label,
        value: draft.shortcuts[field],
        required: true,
        error: errorFor(`shortcuts.${field}`),
        onChange: set(`shortcuts.${field}`)
      })
    )
  );

  const performance = fieldsetBlock(
    'Performance',
    selectField({
      id: 'settings-quality',
      label: 'Translation quality preference',
      value: draft.performance.quality,
      options: QUALITY_OPTIONS,
      onChange: set('performance.quality')
    }),
    checkboxField({
      id: 'settings-low-latency',
      label: 'Low latency mode',
      checked: draft.performance.lowLatency,
      hint: 'Latency cannot be measured without a translation backend.',
      onChange: set('performance.lowLatency')
    }),
    selectField({
      id: 'settings-resource-usage',
      label: 'Resource usage preference',
      value: draft.performance.resourceUsage,
      options: RESOURCE_OPTIONS,
      onChange: set('performance.resourceUsage')
    }),
    checkboxField({
      id: 'settings-background',
      label: 'Keep translating in the background',
      checked: draft.performance.backgroundProcessing,
      onChange: set('performance.backgroundProcessing')
    })
  );

  const privacy = fieldsetBlock(
    'Privacy',
    checkboxField({
      id: 'settings-privacy-audio',
      label: 'Audio capture permission',
      checked: draft.privacy.audioCaptureAllowed,
      hint: 'A stored preference only. The browser asks for microphone access separately.',
      onChange: set('privacy.audioCaptureAllowed')
    }),
    checkboxField({
      id: 'settings-privacy-screenshots',
      label: 'Screenshot permission',
      checked: draft.privacy.screenshotsAllowed,
      hint: 'Screenshots you pick from your device are only used in the panel you open.',
      onChange: set('privacy.screenshotsAllowed')
    }),
    checkboxField({
      id: 'settings-privacy-history',
      label: 'Keep session history',
      checked: draft.privacy.keepHistory,
      hint: 'When off, new sessions are kept in memory only and are not written to storage.',
      onChange: set('privacy.keepHistory')
    }),
    selectField({
      id: 'settings-privacy-retention',
      label: 'Memory retention',
      value: draft.privacy.memoryRetention,
      options: RETENTION_OPTIONS,
      onChange: set('privacy.memoryRetention')
    }),
    buttonRow([
      button({
        label: 'Delete local session history',
        variant: 'destructive',
        onClick: () => {
          confirmationDialog({
            title: 'Delete local session history?',
            message:
              'Every session summary recorded by this app on this device is removed. This cannot be undone.',
            confirmLabel: 'Delete history',
            onConfirm: () => actions.deleteHistory()
          });
        }
      }),
      button({
        label: 'Clear personal game dictionary',
        variant: 'destructive',
        onClick: () => {
          confirmationDialog({
            title: 'Clear personal game dictionary?',
            message:
              'All dictionary entries, including the built-in demo entries, are removed from this device.',
            confirmLabel: 'Clear dictionary',
            onConfirm: () => actions.clearDictionary()
          });
        }
      })
    ])
  );

  const accounts = fieldsetBlock(
    'Accounts & devices',
    h(
      'p',
      { class: 'hint' },
      'Game accounts cannot be linked from this build. Each row says what an integration would need, and a local subtitle relay needs a server on your own network.'
    ),
    h(
      'ul',
      { class: 'bullet-list' },
      ACCOUNT_LINKS.map((link) =>
        h(
          'li',
          {},
          `${link.label} `,
          sourceBadge('unsupported', 'Not linkable here'),
          ` — ${link.reason}`
        )
      )
    ),
    textField({
      id: 'settings-relay-address',
      label: 'Local subtitle relay address (LAN)',
      value: state.relay.address,
      placeholder: 'http://192.168.1.10:8787',
      hint: 'Saved immediately on this device. Live Studio → Multi-device Subtitles uses it.',
      onChange: (value) => actions.setRelayField('address', value)
    }),
    checkboxField({
      id: 'settings-relay-enabled',
      label: 'Use the local subtitle relay',
      checked: state.relay.enabled,
      hint: 'The relay app itself must run on your computer or NAS; a browser page cannot host it.',
      onChange: (checked) => actions.setRelayField('enabled', checked)
    }),
    buttonRow([
      button({ label: 'Test relay connection', onClick: () => actions.testRelay() })
    ])
  );

  return h(
    'div',
    { class: 'view view--settings' },
    h(
      'header',
      { class: 'view-header' },
      h('h1', {}, 'Settings'),
      h(
        'p',
        { class: 'muted' },
        'Preferences are stored on this device. Nothing is sent to a server.'
      ),
      state.notice ? noticeBar(state.notice, () => actions.dismissNotice()) : null
    ),
    block(
      'Preferences',
      'One page, grouped by area. Save applies the draft; Cancel discards your changes.',
      h(
        'div',
        { class: 'settings-groups' },
        general,
        audio,
        subtitles,
        overlay,
        shortcuts,
        performance,
        privacy,
        accounts
      )
    ),
    formActions([
      button({
        label: 'Save changes',
        variant: 'primary',
        disabled: blockingErrors,
        onClick: () => {
          const result = actions.saveSettings();
          if (result.ok) navigate('home');
        }
      }),
      button({
        label: 'Cancel',
        onClick: () => {
          actions.cancelSettings();
          navigate('home');
        }
      }),
      button({ label: 'Reset draft to defaults', onClick: () => actions.resetSettings() })
    ]),
    blockingErrors
      ? h(
          'p',
          { class: 'error', role: 'alert' },
          'Some settings need attention before saving. Fix the highlighted fields.'
        )
      : null
  );
}
