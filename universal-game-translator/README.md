# Universal Game Translator

Independent product UI for AIGAMERIA: **UI structure and one user journey only**.
No visual design, no animation, no backend, no dependencies, no build step.

Status: the UI structure of the single journey is complete and was verified in a
browser at phone (404 px) and desktop (1280 px) widths. Backend integration has
not started; every capability that needs a service says so in the UI.

## Three destinations, nothing else

| Destination | Contains |
| --- | --- |
| **Home** | Game selection (search, catalog, recently played, manual entry, platform), translation setup, engine status, 11 AI Game Intelligence panels (recorded continuity and the Universal Game Brain), previous-session summary |
| **Live Studio** | Live translation panel (subtitle preview, current segment, recent dialogue, correction) and 12 contextual AI tools (voice, scanner, quest, enemy, build, choices, exploration, achievements, companion, co-op, multi-device subtitles, continuity), plus the full-screen subtitle display |
| **Settings** | One page, eight groups: General, Audio, Subtitles, Overlay, Shortcuts, Performance, Privacy, Accounts & devices |

Features never become standalone pages: they open as contextual panels, expandable
sections or dialogs inside these three destinations.

## Running it

Static site, zero build, zero dependencies:

- `index.html` at the top level, plain ES modules under `src/`.
- Serve the repository root over http (the app's Run/preview, or
  `python3 -m http.server` on a computer) and open `index.html`.

Routes: `#/home` (default), `#/studio`, `#/settings`.

## Documentation

| Document | Contents |
| --- | --- |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Shell, routing, store, render cycle, persistence keys, component layers, file responsibilities, Persian/RTL model, styling contract |
| [docs/USER-JOURNEY.md](docs/USER-JOURNEY.md) | The one journey step by step with the code that implements each step |
| [docs/FEATURES.md](docs/FEATURES.md) | Every screen, panel, field and control, marked local / demo / backend |
| [docs/TESTING.md](docs/TESTING.md) | What was verified in a browser, what was not, and how to re-walk it |
| [docs/INTEGRATION.md](docs/INTEGRATION.md) | Integration boundaries for AIGAMERIA: game, translation, engine, AI tools, sessions, relay, overlay, account links, Persian fonts |
| [docs/CHANGELOG.md](docs/CHANGELOG.md) | Commit history and what each commit added |

## What works, what is demo

Works locally and is stored on the device:

- Game selection, manual game entry with duplicate prevention, recently played list,
  active game context and its platform; persisted across reloads.
- Translation configuration: languages, mode, outputs, volumes, voice, subtitle
  preferences; validation; start / pause / resume / stop.
- Session summaries recorded by the app (game, platform, languages, mode, length,
  dialogue count, dialogue snapshots, resume context); delete history.
- Personal game dictionary, spoiler level, settings draft with validation, save,
  cancel, reset.
- Multi-device relay preferences and saved receiving displays; full-screen subtitle
  display preferences.

Labelled demo or unsupported (never faked):

- **No audio capture, no screen capture, no speech recognition, no speech
  synthesis, no translation service, no game API, no overlay window, no relay
  server, no account linking.**
- The translation engine shows **fixture dialogue** from `DEMO_SCRIPT`; only Persian
  has demo translations, other targets state that a backend is required.
- AI tools return **labelled demo fixtures**; questions are never answered with
  invented text; "Test audio", "Preview voice" and "Test connection" state plainly
  that nothing was played or reached.
- Quest, enemy, build, choice, exploration, achievement, community and knowledge
  content are reference fixtures, not game data.
- Latency shows `—`, never a made-up number.

## Conventions

- Plain semantic HTML and minimal structural CSS (`styles.css`), easy to replace in a
  styling phase; no theme, no effects, no motion.
- Persian/RTL: shell direction from the application language, logical properties,
  text direction per run, explicit direction for dialogue, `dir="auto"` inputs.
- Every form control has a label, a default, validation, an error, an empty and a
  disabled state, and every button performs a real action.

## Repository

- Branch: `feat/universal-game-translator-ui` (default branch)
- Latest work: see [docs/CHANGELOG.md](docs/CHANGELOG.md)
- No license file yet; ask the owner before redistributing.
