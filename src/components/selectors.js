/** Reusable selectors: game, platform, language, translation mode, spoiler level. */
import { h, emptyState, badge, appendAll } from './dom.js';
import {
  PLATFORMS,
  LANGUAGES,
  TRANSLATION_MODES,
  SPOILER_LEVELS,
  SUPPORTED_GAMES,
  DEMO_FIXTURE_TARGETS,
  platformLabel,
  languageLabel
} from '../data/catalog.js';
import {
  selectField,
  textField,
  radioGroup,
  button,
  buttonRow
} from './formControls.js';

export function platformSelector({
  id,
  label = 'Platform',
  value = 'pc',
  onChange,
  required = false,
  error,
  hint,
  disabled = false
}) {
  return selectField({
    id,
    label,
    value,
    required,
    error,
    hint,
    disabled,
    onChange,
    options: PLATFORMS.map((platform) => ({ value: platform.id, label: platform.label }))
  });
}

export function languageSelector({
  id,
  label,
  value,
  onChange,
  allowAuto = false,
  required = false,
  error,
  hint,
  disabled = false
}) {
  const options = LANGUAGES.map((language) => ({
    value: language.code,
    label:
      DEMO_FIXTURE_TARGETS.includes(language.code)
        ? `${language.label} (demo fixtures)`
        : language.label
  }));
  if (allowAuto) options.unshift({ value: 'auto', label: 'Auto-detect' });
  return selectField({
    id,
    label,
    value,
    onChange,
    required,
    error,
    hint,
    disabled,
    options
  });
}

export function modeSelector({ value, onChange }) {
  return radioGroup({
    id: 'translation-mode',
    name: 'translation-mode',
    label: 'Translation mode',
    value,
    onChange,
    options: TRANSLATION_MODES.map((mode) => ({ value: mode.id, label: mode.label })),
    hint: TRANSLATION_MODES.find((mode) => mode.id === value)?.description
  });
}

export function spoilerSelector({ value, onChange, hint }) {
  return radioGroup({
    id: 'spoiler-level',
    name: 'spoiler-level',
    label: 'Spoiler protection level',
    value,
    onChange,
    options: SPOILER_LEVELS.map((level) => ({ value: level.id, label: level.label })),
    hint: hint || SPOILER_LEVELS.find((level) => level.id === value)?.description
  });
}

function coverPlaceholder(game) {
  const initials = game.title
    .replace(/[^A-Za-z ]/g, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
  return h(
    'div',
    { class: 'game-cover', role: 'img', 'aria-label': `${game.title} cover placeholder` },
    initials || 'GT'
  );
}

function gameMeta(game) {
  const platforms = (game.platforms || [game.platform])
    .map((platform) => platformLabel(platform))
    .join(', ');
  const parts = [platforms];
  if (game.version) parts.push(`v${game.version}`);
  parts.push(game.profile || 'Manual entry');
  return parts.join(' · ');
}

const openDisclosures = new Map();

function disclosure(options, ...children) {
  const details = h('details', {
    class: 'disclosure',
    id: options.id,
    open: openDisclosures.get(options.id) || null
  });
  details.addEventListener('toggle', () =>
    openDisclosures.set(options.id, details.open)
  );
  details.appendChild(h('summary', {}, options.summary));
  appendAll(details, children);
  return details;
}

/**
 * Game selector: search, select, recently played and manual entry.
 * The full game list is the built-in reference profiles plus locally added games.
 */
export function gameSelector({ state, actions }) {
  const query = state.gameQuery.trim().toLowerCase();
  const catalog = [...SUPPORTED_GAMES, ...state.customGames];
  const matches = catalog.filter(
    (game) => !query || game.title.toLowerCase().includes(query)
  );
  const activeId = state.activeGame ? state.activeGame.id : null;

  const searchField = textField({
    id: 'game-search',
    label: 'Search games',
    value: state.gameQuery,
    placeholder: 'Search by title',
    hint: 'Searches built-in game profiles and games you entered manually.',
    onInput: (value) => actions.setGameQuery(value)
  });

  const resultList = matches.length
    ? h(
        'ul',
        { class: 'game-list' },
        matches.map((game) =>
          h(
            'li',
            { class: 'game-list__item' },
            coverPlaceholder(game),
            h(
              'div',
              { class: 'game-list__meta' },
              h('strong', {}, game.title),
              h('span', { class: 'muted' }, gameMeta(game)),
              game.custom ? badge('Manual entry', 'local') : null
            ),
            button({
              label: activeId === game.id ? 'Selected' : 'Select',
              disabled: activeId === game.id,
              ariaLabel: `Select ${game.title}`,
              onClick: () => actions.selectGame(game)
            })
          )
        )
      )
    : emptyState(
        query
          ? `No game matches “${state.gameQuery.trim()}”. Add it manually below.`
          : 'No games available.'
      );

  const recent = state.recentGames.length
    ? h(
        'ul',
        { class: 'game-list game-list--compact' },
        state.recentGames.map((game) =>
          h(
            'li',
            { class: 'game-list__item' },
            h(
              'div',
              { class: 'game-list__meta' },
              h('strong', {}, game.title),
              h('span', { class: 'muted' }, gameMeta(game))
            ),
            button({
              label: activeId === game.id ? 'Selected' : 'Resume game',
              disabled: activeId === game.id,
              onClick: () => actions.selectGame(game)
            })
          )
        )
      )
    : emptyState('No recently played games yet. Select a game to start the list.');

  const draft = state.manualDraft;

  const manualForm = disclosure(
    { id: 'manual-entry', summary: 'Add a game that is not listed' },
    h(
      'div',
      { class: 'form' },
      textField({
        id: 'manual-title',
        label: 'Game title',
        value: draft.title,
        required: true,
        placeholder: 'Game name as it appears on your platform',
        error: draft.error,
        onInput: (value) => actions.setManualField('title', value)
      }),
      platformSelector({
        id: 'manual-platform',
        value: draft.platform,
        onChange: (value) => actions.setManualField('platform', value)
      }),
      textField({
        id: 'manual-version',
        label: 'Game version (optional)',
        value: draft.version,
        placeholder: 'e.g. 1.2.3',
        hint: 'Used to keep version-specific knowledge separate.',
        onInput: (value) => actions.setManualField('version', value)
      }),
      buttonRow([
        button({
          label: 'Add and select game',
          variant: 'primary',
          onClick: () => actions.submitManualGame()
        }),
        button({
          label: 'Clear fields',
          onClick: () => actions.clearManualDraft()
        })
      ])
    )
  );

  return h(
    'div',
    { class: 'game-selector' },
    searchField,
    h('h3', {}, 'Available games'),
    resultList,
    h('h3', {}, 'Recently played'),
    recent,
    manualForm
  );
}

export function activeGameSummary(game, onOpenSelector) {
  if (!game) {
    return h(
      'div',
      { class: 'active-game active-game--empty' },
      h('p', {}, 'No active game. Choose or add a game to set the translation context.'),
      onOpenSelector
        ? button({ label: 'Choose a game', onClick: onOpenSelector })
        : null
    );
  }
  return h(
    'div',
    { class: 'active-game' },
    coverPlaceholder(game),
    h(
      'div',
      { class: 'active-game__meta' },
      h('strong', {}, game.title),
      h('span', { class: 'muted' }, gameMeta(game)),
      h(
        'span',
        { class: 'muted' },
        `Coverage: ${game.custom ? 'manual entry — reference notes only' : 'built-in reference profile, no game integration'}`
      )
    ),
    badge(game.custom ? 'Manual' : 'Reference profile', game.custom ? 'local' : 'demo')
  );
}

export function gameContextLabel(game) {
  if (!game) return 'No game selected';
  return `${game.title} · ${platformLabel(game.platform || (game.platforms || [])[0])}`;
}

export function languageSummary(config) {
  const source =
    config.sourceLanguage === 'auto'
      ? 'Auto-detect'
      : languageLabel(config.sourceLanguage);
  return `${source} → ${languageLabel(config.targetLanguage)}`;
}
