/**
 * Full-screen subtitle display — the translation shown directly, like a subtitle
 * overlay. It covers the app window (and the screen in browser fullscreen).
 *
 * A browser cannot draw over another application, so this is not an OS-level
 * overlay: the desktop app would use a transparent always-on-top window, and a TV
 * or second screen would receive the same cues through the local relay.
 */
import { h, clear } from './dom.js';
import {
  button,
  buttonRow,
  checkboxField,
  rangeField,
  selectField
} from './formControls.js';
import {
  SUBTITLE_POSITIONS,
  languageDirection,
  languageLabel,
  modeLabel
} from '../data/catalog.js';

const POSITION_CLASS = {
  top: 'overlay-display--top',
  middle: 'overlay-display--middle',
  bottom: 'overlay-display--bottom'
};

export function renderSubtitleOverlay(state, actions) {
  const root = document.getElementById('subtitle-overlay-root');
  if (!root) return;

  clear(root);
  root.hidden = !state.overlay.open;
  if (!state.overlay.open) return;

  const overlay = state.overlay;
  const config = state.config;
  const segment = state.engine.segments[0] || null;
  const targetLanguage = segment ? segment.targetLanguage : config.targetLanguage;
  const sourceLanguage =
    segment && segment.sourceLanguage !== 'auto' ? segment.sourceLanguage : 'en';
  const targetDir = languageDirection(targetLanguage);
  const sourceDir = languageDirection(sourceLanguage);
  const scale = Math.max(80, Math.min(130, overlay.scale)) / 100;
  const background = Math.max(0, Math.min(100, overlay.background)) / 100;
  const position = config.subtitlePrefs.position;

  const shell = h('div', {
    class: 'overlay-display',
    role: 'region',
    'aria-label': 'Full-screen subtitle display',
    // The app underneath is not the game: keep it dimmed so the cue stays
    // readable, and let the darkness control go fully black.
    style: { backgroundColor: `rgba(0, 0, 0, ${(0.35 + background * 0.65).toFixed(2)})` }
  });

  const stage = h('div', {
    class: `overlay-display__stage ${
      POSITION_CLASS[position] || 'overlay-display--bottom'
    }`
  });

  const card = h('div', {
    class: 'overlay-display__card',
    style: { fontSize: `${scale}em` }
  });

  card.appendChild(
    h(
      'p',
      { class: 'overlay-display__meta' },
      `${state.engine.phase === 'idle' ? 'not started' : state.engine.phase} · ${languageLabel(
        targetLanguage
      )} · ${modeLabel(config.mode)} · demo subtitles`
    )
  );

  if (segment) {
    card.appendChild(h('p', { class: 'overlay-display__speaker' }, segment.speaker));
    if (overlay.showOriginal) {
      card.appendChild(
        h(
          'p',
          { class: 'overlay-display__original bidi-text', dir: sourceDir, lang: sourceLanguage },
          segment.original
        )
      );
    }
    card.appendChild(
      h(
        'p',
        {
          class: 'overlay-display__translation bidi-text',
          dir: targetDir,
          lang: targetLanguage
        },
        segment.translation ||
          'No demo translation for this target language. A translation backend is required.'
      )
    );
  } else {
    card.appendChild(
      h(
        'p',
        { class: 'overlay-display__empty' },
        'No subtitles yet. Start translation in Live Studio.'
      )
    );
  }

  stage.appendChild(card);
  shell.appendChild(stage);

  if (overlay.controlsVisible) {
    shell.appendChild(
      h(
        'div',
        { class: 'overlay-display__controls' },
        h('p', { class: 'overlay-display__title' }, 'Subtitle display'),
        overlay.error
          ? h('p', { class: 'overlay-display__error', role: 'alert' }, overlay.error)
          : null,
        // The exit stays at the top of the panel, so it is reachable even when the
        // rest of the controls need scrolling on a short screen.
        buttonRow([
          button({
            label: 'Close subtitle display',
            variant: 'primary',
            onClick: () => actions.closeOverlayDisplay()
          }),
          button({
            label: 'Hide controls',
            onClick: () => actions.toggleOverlayDisplayControls()
          })
        ]),
        rangeField({
          id: 'overlay-scale',
          label: 'Text size',
          value: overlay.scale,
          min: 80,
          max: 130,
          step: 10,
          format: (value) => `${value}%`,
          onInput: (value) => actions.setOverlayDisplayField('scale', value)
        }),
        rangeField({
          id: 'overlay-background',
          label: 'Background darkness',
          value: overlay.background,
          min: 0,
          max: 100,
          onInput: (value) => actions.setOverlayDisplayField('background', value)
        }),
        selectField({
          id: 'overlay-position',
          label: 'Position on screen',
          value: position,
          options: SUBTITLE_POSITIONS.map((entry) => ({
            value: entry.id,
            label: entry.label
          })),
          onChange: (value) => actions.setConfigField('subtitlePrefs.position', value)
        }),
        checkboxField({
          id: 'overlay-show-original',
          label: 'Show original dialogue',
          checked: overlay.showOriginal,
          onChange: (checked) => actions.setOverlayDisplayField('showOriginal', checked)
        }),
        h(
          'p',
          { class: 'overlay-display__note' },
          'Covers the app window only. A browser cannot draw over another application; the desktop build would use an always-on-top window and a TV or second screen would get the same cues from the local relay.'
        )
      )
    );
  } else {
    shell.appendChild(
      h(
        'div',
        { class: 'overlay-display__handles' },
        button({
          label: 'Show controls',
          onClick: () => actions.toggleOverlayDisplayControls()
        })
      )
    );
  }

  root.appendChild(shell);
}
