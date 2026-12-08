# Universal Game Translator

Independent product UI for AIGAMERIA. This repository contains the **UI structure and
user journey only**: no visual design, no animation, no backend.

The whole product has three destinations and nothing else:

| Destination | Contains |
| --- | --- |
| **Home** | Game selection, translation setup, engine status, AI Game Intelligence (11 expandable panels, including the AI Game Continuity Engine and the Universal Game Brain) |
| **Live Studio** | Live translation panel plus 11 contextual AI tool panels (voice, scanner, quest, enemy, build, choices, exploration, achievements, companion, co-op, continuity) |
| **Settings** | One page, seven groups: General, Audio, Subtitles, Overlay, Shortcuts, Performance, Privacy |

Features never become standalone pages: they open as contextual panels, expandable
sections or dialogs inside these three destinations.

## Running it

Static site, no build step and no dependencies:

- `index.html` at the top level with plain ES modules under `src/`.
- Open `index.html` over http (the app's Run/preview), or any static file server.

## File map

```
index.html                     app shell: sidebar (desktop) / bottom nav (mobile), three sections, dialog root
styles.css                     structural layout only — replace this file for visual design
src/main.js                    hash routing (#/home, #/studio, #/settings), re-render, focus restore
src/state.js                   single store, actions, localStorage persistence, demo dialogue engine
src/data/catalog.js            languages, platforms, modes, voices, game profiles, demo dialogue script, defaults
src/data/fixtures.js           demo fixtures for the AI panels (quest, enemy, build, choices, map, achievements…)
src/services/translationEngine.js  honest capability flags + the engine status rows
src/services/aiService.js      AI service boundary: labelled demo answers, knowledge search, companion replies
src/components/dom.js          h() helper, blocks, badges, source labels
src/components/formControls.js field, text, textarea, select, checkbox, radio group, range, buttons
src/components/selectors.js    game selector, platform selector, language selector, mode + spoiler selectors
src/components/panels.js       status table, AI response, dialogue segment, tool panel, uploader, dialog, summary
src/components/translationSettings.js  the translation setup form used on Home
src/views/home.js              Home
src/views/studio.js            Live Studio
src/views/settings.js          Settings
```

## What is real, what is demo

Real (works locally, stored on the device):

- Game selection, manual game entry, recently played list, active game context.
- Translation configuration (languages, mode, outputs, volumes, voice, subtitle preferences).
- Start / pause / resume / stop flow and local session summaries (dialogue count, length, languages, mode).
- Personal game dictionary add/remove, spoiler level, settings draft + validation + save/cancel.
- Session history, resume context, delete history, clear dictionary.

Demo / unavailable (always labelled in the UI):

- **No audio capture, no screen capture, no speech recognition, no text-to-speech, no overlay window, no game API.**
- The translation engine shows **fixture dialogue** from `DEMO_SCRIPT`; translations only exist for Persian.
- AI tools return **labelled demo fixtures**; questions are never answered with invented text.
- Voice preview and "Test audio" state plainly that nothing was played.
- Achievement, enemy, quest, map and build data are reference fixtures, not game data.

## Integration boundaries (for a later AIGAMERIA connection)

- **Game context** — `state.activeGame` (`{id, title, platform, ranges of platforms, version}`); set by `actions.selectGame`.
- **Translation configuration** — `state.config` (source/target language, mode, outputs, volumes, voice, subtitle prefs).
- **Engine** — `src/services/translationEngine.js`. `ENGINE_CAPABILITIES` is the single place where capture, recognition, TTS, overlay and backend support are declared; `describeEngine(state)` builds the status rows from those flags.
- **AI tools interface** — `src/services/aiService.js`: `askAI`, `brainSearch`, `companionReply`, `aiServiceResult`. Replace the bodies, keep the return shapes (`{ok, source, title, body, items}`).
- **Session context** — `state.sessions` entries (`gameId`, `startedAt`, `durationSeconds`, `segmentCount`, `mode`, languages, `summary`, `segments`).

Answer new backend requests with an explicit error while a capability flag is `false`, rather than implying a service exists.
