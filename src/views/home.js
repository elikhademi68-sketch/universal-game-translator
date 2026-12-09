/** HOME — game selection, translation setup, engine status, AI intelligence. */
import {
  h,
  block,
  badge,
  emptyState,
  bulletList,
  definitionList,
  sourceBadge
} from '../components/dom.js';
import {
  button,
  buttonRow,
  textField
} from '../components/formControls.js';
import {
  gameSelector,
  activeGameSummary,
  gamePlatformSelector,
  spoilerSelector
} from '../components/selectors.js';
import { createTranslationSettings } from '../components/translationSettings.js';
import {
  noticeBar,
  statusTable,
  demoNote,
  aiResponse,
  accordion,
  sessionSummary
} from '../components/panels.js';
import { describeEngine } from '../services/translationEngine.js';
import {
  GAME_INTELLIGENCE,
  brainSearch,
  fixtureInventory
} from '../services/aiService.js';
import {
  LEARN_ENTRIES,
  COMMUNITY_ENTRIES,
  STORY_COMPANION_ENTRIES,
  CONTINUITY,
  KNOWLEDGE,
  FIXTURE_NOTICE
} from '../data/fixtures.js';

function intelligenceContent(item, ctx) {
  const { state, actions, openTool } = ctx;
  const inventory = fixtureInventory();

  switch (item.id) {
    case 'personal-dictionary': {
      const draft = state.dictionaryDraft;
      return h(
        'div',
        {},
        h(
          'p',
          { class: 'section-note' },
          'Terms you add here are stored on this device and are not sent anywhere.'
        ),
        state.dictionary.length
          ? h(
              'ul',
              { class: 'bullet-list' },
              state.dictionary.map((entry) =>
                h(
                  'li',
                  {},
                  h('strong', {}, entry.term),
                  entry.note ? ` — ${entry.note}` : '',
                  ' ',
                  entry.custom ? badge('Your entry', 'local') : badge('Reference entry', 'demo'),
                  button({
                    label: 'Remove',
                    ariaLabel: `Remove ${entry.term}`,
                    onClick: () => actions.removeDictionaryTerm(entry.id)
                  })
                )
              )
            )
          : emptyState('Your dictionary is empty. Add your first term below.'),
        h(
          'div',
          { class: 'form' },
          textField({
            id: 'dictionary-term',
            label: 'Term',
            value: draft.term,
            required: true,
            placeholder: 'Name or phrase to keep',
            error: draft.error,
            onInput: (value) => actions.setDictionaryDraft('term', value)
          }),
          textField({
            id: 'dictionary-note',
            label: 'Note (optional)',
            value: draft.note,
            placeholder: 'How it should be treated',
            onInput: (value) => actions.setDictionaryDraft('note', value)
          }),
          buttonRow([
            button({
              label: 'Add term',
              variant: 'primary',
              onClick: () => actions.addDictionaryTerm()
            })
          ])
        )
      );
    }

    case 'spoiler-protection':
      return h(
        'div',
        {},
        spoilerSelector({
          value: state.spoilerLevel,
          onChange: (value) => actions.setSpoilerLevel(value)
        }),
        h(
          'p',
          { class: 'hint' },
          'This level also filters the dialogue choices in the Live Studio Choice Simulator.'
        )
      );

    case 'learn-while-playing':
      return h(
        'div',
        {},
        demoNote('Vocabulary entries below come from local fixtures, not from your game.'),
        bulletList(
          LEARN_ENTRIES.map(
            (entry) => `${entry.term} — ${entry.translation} (${entry.note})`
          )
        )
      );

    case 'community-translation':
      return h(
        'div',
        {},
        demoNote('Community translations need a community service. Nothing is connected; entries are examples.'),
        h(
          'ul',
          { class: 'bullet-list' },
          COMMUNITY_ENTRIES.map((entry) =>
            h('li', {}, `${entry.text} `, badge(`${entry.votes} votes (demo)`, 'demo'))
          )
        )
      );

    case 'continuity': {
      const sessions = state.sessions;
      const last = sessions[0] || null;
      const storedDialogue =
        last && Array.isArray(last.segments) ? last.segments.length : 0;
      return h(
        'div',
        {},
        h('h4', {}, 'Recorded by this app'),
        definitionList([
          [
            'Last played session',
            last
              ? `${last.gameTitle} · ${new Date(last.startedAt).toLocaleString()}`
              : 'No session recorded yet.'
          ],
          [
            'Dialogue stored for resume',
            last
              ? storedDialogue
                ? `${storedDialogue} dialogue segment(s)`
                : 'None — this session was recorded before dialogue snapshots'
              : '—'
          ],
          ['Session summaries', `${sessions.length} recorded on this device`]
        ]),
        sessions.length
          ? h(
              'div',
              {},
              h('h4', {}, 'Structured session history'),
              h(
                'div',
                { class: 'session-list' },
                sessions.map((session) =>
                  sessionSummary({
                    session,
                    actions: {
                      resumeSession: () => {
                        const result = actions.resumeSession(session.id);
                        if (result.ok) ctx.navigate('studio');
                      }
                    }
                  })
                )
              )
            )
          : emptyState(
              'No sessions recorded yet. Start translation to create a local session summary.'
            ),
        h('h4', {}, 'Demo story context (not from your game)'),
        demoNote(
          'Story facts below are local reference fixtures. No save file, quest log or inventory is read from the game.'
        ),
        definitionList([
          ['Last known location', CONTINUITY.lastLocation],
          ['Completed quests', CONTINUITY.completedQuests.join(' · ')],
          ['Active quests', CONTINUITY.activeQuests.join(' · ')],
          ['Important dialogue', CONTINUITY.importantDialogue.join(' · ')],
          ['Player decisions', CONTINUITY.decisions.join(' · ')],
          ['Important characters', CONTINUITY.characters.join(' · ')],
          ['Collected items', CONTINUITY.items.join(' · ')],
          ['Unresolved clues', CONTINUITY.clues.join(' · ')]
        ]),
        buttonRow([
          button({
            label: 'Continue from last session',
            variant: 'primary',
            disabled: !last,
            onClick: () => {
              if (!last) return;
              const result = actions.resumeSession(last.id);
              if (result.ok) ctx.navigate('studio');
            }
          })
        ])
      );
    }

    case 'universal-brain': {
      const result = state.brain.result;
      return h(
        'div',
        {},
        h(
          'p',
          { class: 'section-note' },
          'Search reference knowledge about story, characters, maps, items, bosses and mechanics.'
        ),
        h(
          'div',
          { class: 'form' },
          textField({
            id: 'brain-query',
            label: 'Ask about this game',
            value: state.brain.query,
            placeholder: 'e.g. boss weaknesses, gate, flame oil',
            error: state.brain.error,
            onInput: (value) => actions.setBrainQuery(value)
          }),
          buttonRow([
            button({
              label: 'Ask AI',
              variant: 'primary',
              onClick: () => actions.askBrain()
            }),
            button({
              label: 'Open companion in Live Studio',
              disabled: !state.activeGame,
              onClick: () => openTool('companion')
            })
          ])
        ),
        result
          ? aiResponse({
              title: result.title || 'Universal Game Brain',
              source: result.source || 'demo',
              body: result.body,
              items: result.items && result.items.length ? result.items : null,
              footer: h('p', { class: 'hint' }, FIXTURE_NOTICE)
            })
          : h(
              'div',
              {},
              h('h4', {}, 'Knowledge available offline'),
              bulletList(
                KNOWLEDGE.map(
                  (entry) => `${entry.title} — ${entry.category} (${entry.version})`
                )
              )
            )
      );
    }

    case 'story-companion':
      return h(
        'div',
        {},
        demoNote('Story notes are local fixtures. No AI backend is connected.'),
        bulletList(inventory.story.map((entry) => `${entry.topic}: ${entry.body}`)),
        buttonRow([
          button({
            label: 'Open companion in Live Studio',
            variant: 'primary',
            disabled: !state.activeGame,
            onClick: () => openTool('companion')
          })
        ])
      );

    case 'quest-interpreter':
      return h(
        'div',
        {},
        h('p', { class: 'section-note' }, item.purpose),
        buttonRow([
          button({
            label: 'Open Quest Interpreter in Live Studio',
            disabled: !state.activeGame,
            onClick: () => openTool('quest')
          })
        ])
      );

    case 'dialogue-decision':
      return h(
        'div',
        {},
        h('p', { class: 'section-note' }, item.purpose),
        buttonRow([
          button({
            label: 'Open Choice Simulator in Live Studio',
            disabled: !state.activeGame,
            onClick: () => openTool('choices')
          })
        ])
      );

    case 'visual-intelligence':
      return h(
        'div',
        {},
        h('p', { class: 'section-note' }, item.purpose),
        buttonRow([
          button({
            label: 'Open World Scanner in Live Studio',
            disabled: !state.activeGame,
            onClick: () => openTool('scanner')
          })
        ])
      );

    case 'character-voice':
      return h(
        'div',
        {},
        h('p', { class: 'section-note' }, item.purpose),
        demoNote('Voice selection works locally. Speech synthesis is not connected.'),
        buttonRow([
          button({
            label: 'Open voice panel in Live Studio',
            disabled: !state.activeGame,
            onClick: () => openTool('voice')
          })
        ])
      );

    default:
      return h('p', {}, item.purpose);
  }
}

export function renderHome(app) {
  const { state, actions, navigate } = app;
  const openTool = (toolId) => {
    if (toolId) actions.setStudioTool(toolId);
    navigate('studio');
  };
  const ctx = { state, actions, navigate, openTool };
  const lastSession = state.sessions[0] || null;

  const sessionRunning =
    state.engine.phase === 'running' || state.engine.phase === 'paused';

  const header = h(
    'header',
    { class: 'view-header' },
    h('h1', {}, 'Home'),
    h(
      'p',
      { class: 'muted' },
      'Choose a game, configure translation, then continue in Live Studio.'
    ),
    sessionRunning
      ? h(
          'p',
          { class: 'muted' },
          state.engine.phase === 'paused'
            ? 'Translation is paused. The session is summarised on Home after you stop it.'
            : 'A translation session is running. It is summarised on Home after you stop it.'
        )
      : null,
    state.notice ? noticeBar(state.notice, () => actions.dismissNotice()) : null
  );

  const previousSession = lastSession
    ? h(
        'div',
        { class: 'block' },
        h('h2', {}, 'Previous session'),
        sessionSummary({
          session: lastSession,
          actions: {
            resumeSession: () => {
              const result = actions.resumeSession(lastSession.id);
              if (result.ok) navigate('studio');
            }
          }
        })
      )
    : null;

  return h(
    'div',
    { class: 'view view--home' },
    header,
    previousSession,
    block(
      'Game selection',
      'The selected game sets the context for the whole app. Built-in games are reference profiles: no game API is connected.',
      activeGameSummary(state.activeGame),
      state.activeGame
        ? gamePlatformSelector({
            game: state.activeGame,
            platforms: state.activeGame.platforms,
            value: state.activeGame.platform,
            onChange: (value) => actions.setGamePlatform(value)
          })
        : null,
      gameSelector({ state, actions })
    ),
    createTranslationSettings({ state, actions, navigate }),
    block(
      'Translation engine status',
      'Every capability below reports what this build can actually do.',
      statusTable(describeEngine(state)),
      demoNote(
        'Demo mode: the engine reads a local dialogue script. It does not capture game audio and does not translate anything on a server.'
      )
    ),
    block(
      'AI Game Intelligence',
      'Expandable panels. Tools open inside Live Studio; dictionaries, spoiler protection and knowledge work here.',
      h(
        'div',
        { class: 'ai-list' },
        GAME_INTELLIGENCE.map((item) =>
          accordion({
            id: `home-ai-${item.id}`,
            title: item.title,
            summary: `${item.availability} · ${item.purpose}`,
            children: intelligenceContent(item, ctx)
          })
        )
      ),
      h('p', { class: 'hint' }, FIXTURE_NOTICE)
    )
  );
}
