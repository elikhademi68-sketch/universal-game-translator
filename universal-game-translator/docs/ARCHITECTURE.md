# Architecture

## What kind of project this is

A static, zero-build, zero-dependency web app: `index.html` plus plain ES modules
under `src/`. There is no bundler, no package.json, no framework, no CSS
preprocessor and no server. It runs from any static file server and from the app's
Run/preview.

That decision is deliberate: the product this stage delivers is **UI structure and a
user journey**, so it must be runnable and readable without tooling.

## Runtime layers

```
index.html            shell: sidebar (desktop) / bottom nav (mobile), 3 view sections,
                      #dialog-root, #subtitle-overlay-root
      │
src/main.js           hash routing, render cycle, focus restore, dialog cleanup,
                      Escape handling, subtitle-display mount
      │
src/views/*.js        Home, Live Studio, Settings: one render function each,
                      returning a DOM node for the whole destination
      │
src/components/*.js   reusable pieces: h()/appendAll, form controls, selectors,
                      panels, translation setup form, full-screen subtitle display
      │
src/services/*.js     boundaries with services that do not exist yet:
                      translationEngine.js (capability flags + status rows),
                      aiService.js (labelled demo answers, knowledge search,
                      companion replies)
      │
src/state.js          single store: all state, all actions, localStorage,
                      demo dialogue engine
      │
src/data/*.js         static reference data: languages, platforms, modes, voices,
                      game catalog, demo dialogue script, demo fixtures,
                      account-link and display-role tables, defaults
```

Data flows down only: `state` → view render → component → DOM. Events call
`actions.*`, which mutate `state` and call `emit()`; every subscriber re-renders.

## Shell (`index.html`)

- One `<nav class="primary-nav">` with exactly three links, each carrying
  `data-route` (`home`, `studio`, `settings`); the active one gets
  `aria-current="page"`.
- Three sibling `<section>`s: `#view-home`, `#view-studio`, `#view-settings`.
  Only the active one is visible; the others are `hidden` and emptied.
- `#dialog-root` holds one confirmation dialog at a time.
- `#subtitle-overlay-root` holds the full-screen subtitle display.
- `<html lang="en" dir="ltr">` is the initial value; the direction is set at
  runtime from the application language (see Persian/RTL below).

## Routing (`src/main.js`)

- Hash routes only: `#/home`, `#/studio`, `#/settings`. An unknown hash renders
  Home.
- `routeFromHash()` parses the hash; `navigate(route)` sets `location.hash`, and
  the `hashchange` listener calls `actions.setRoute(route)`.
- `paint()` runs on every `subscribe` notification:
  1. takes the current route,
  2. captures the focused element's id and caret position,
  3. empties and hides the other two sections,
  4. renders the active view into its section,
  5. closes any confirmation dialog when the route changed,
  6. toggles `body.overlay-display-open` from `state.overlay.open`,
  7. mounts the subtitle display,
  8. restores focus and caret.
- There is no client-side router library, no nested routes, no separate pages for
  features: features are sections, panels, drawers or dialogs inside the three
  destinations.

## Store (`src/state.js`)

One mutable object plus a listener set. No reducers, no immutability, no
middleware. The API is:

- `getState()` — the live state object.
- `subscribe(listener)` — called on every `emit()`; returns an unsubscribe.
- `emit()` — notifies every listener (views re-render).
- `actions` — ~60 named actions. They are the only writers; views never mutate
  state directly.
- Helpers exported for views: `clone()`, `getPath()`, `setPath()`,
  `applyDocumentLanguage()`, `syncDocumentLanguage()`, `validateSettings()`,
  `enginePhaseLabel()`, `demoTranslationAvailable()`.

### State groups

| Group | Holds |
| --- | --- |
| `route` | `home`, `studio`, `settings` |
| `activeGame`, `customGames`, `recentGames`, `gameQuery`, `manualDraft` | game context and selection |
| `config` | source/target language, mode, outputs, volumes, voice, emotion, speed, pitch, subtitle preferences |
| `engine` | `phase` (`idle`/`running`/`paused`/`stopped`), `startedAt`, `segments` (max 12), `error` |
| `correction` | inline translation correction (`segmentId`, `text`, `error`) |
| `sessions`, `resumeContext` | recorded session summaries (max 20) and the resumed one |
| `dictionary`, `dictionaryDraft` | personal game dictionary |
| `settings`, `settingsDraft`, `settingsErrors` | saved preferences, draft and validation errors |
| `studioTool` | which Live Studio panel is open |
| `spoilerLevel` | `none`/`mild`/`strict` (filters the Choice Simulator) |
| `scan`, `exploration`, `brain`, `quest`, `enemy` | form + result state of those AI panels |
| `companion` | personality, style, voice, conversation, draft |
| `coop` | mode, members, draft, objective, chat |
| `relay` | local relay address, enable, mirror targets, saved displays, draft, status |
| `overlay` | full-screen display: open, scale, background darkness, show original, controls visible, error |
| `notice` | one `{kind: info\|error, text}` banner |

### Persistence

`localStorage` only. Every write is wrapped in `try/catch`; the app works without
storage.

| Key | Written by | Contents |
| --- | --- | --- |
| `ugt.game-state.v1` | `selectGame`, `setGamePlatform`, `resumeSession` | active game, recently played |
| `ugt.config.v1` | config actions, `saveSettings` | translation configuration |
| `ugt.settings.v1` | `saveSettings` | preferences |
| `ugt.sessions.v1` | `stopTranslation`, `deleteHistory` | session summaries with dialogue snapshots |
| `ugt.games.v1` | `submitManualGame` | manually added games |
| `ugt.dictionary.v1` | dictionary actions | personal dictionary |
| `ugt.relay.v1` | relay actions | relay address, enable, mirror targets, saved displays |
| `ugt.overlay-display.v1` | subtitle display controls | text size, background darkness, show original |

Nothing is stored per user account, nothing is sent anywhere.

### Demo dialogue engine

`actions.startTranslation()` validates the setup (`validateStart()`: game chosen,
languages different, at least one output), sets `engine.phase = 'running'`, pushes
the first segment and starts a 4-second interval. `pushDemoSegment()` takes the next
entry of `DEMO_SCRIPT` (`src/data/catalog.js`), attaches the translation for the
current target language if a fixture exists (Persian only), sets
`translationStatus: 'demo' | 'unavailable'` and `audioStatus`, and keeps the newest
12 segments.

`pause`/`resume` stop and restart the interval. `stop` records a session
(`gameId`, platform, timestamps, duration, segment count, mode, languages,
`summary` lines, segment snapshots) and persists it when history is enabled.

## Views

| File | Destination | Shape |
| --- | --- | --- |
| `src/views/home.js` | Home | game selection → translation setup → engine status → 11 AI intelligence panels (two of them carry the continuity history and the Universal Game Brain) |
| `src/views/studio.js` | Live Studio | header + live translation panel + 12 contextual AI tool panels; the tool list is a rail, the open panel is an aside that becomes full-screen on mobile |
| `src/views/settings.js` | Settings | one page, eight groups, draft + save/cancel/reset, confirmation dialogs for deletions |

Each view module exports one `render…(app)` function that builds and returns a
complete DOM node. Views hold no state of their own except module-level UI memory
that must survive re-render (open `<details>` sections, dialog close callbacks,
overlay open state is in the store anyway).

## Components

| File | Provides |
| --- | --- |
| `dom.js` | `h()`, `appendAll()` (merges consecutive strings, wraps text runs in `span[dir="auto"]`), `clear()`, `badge()`, `sourceBadge()`, `block()`, `fieldsetBlock()`, `emptyState()`, `definitionList()`, `bulletList()` |
| `formControls.js` | `field`, `textField`, `textareaField`, `selectField` (optgroups), `checkboxField`, `rangeField`, `radioGroup`, `button`, `buttonRow`, `formActions` |
| `selectors.js` | `gameSelector`, `activeGameSummary`, `gamePlatformSelector`, `languageSelector`, `modeSelector`, `spoilerSelector`, `languageSummary`, `gameContextLabel` |
| `panels.js` | `statusIndicator`, `statusTable`, `demoNote`, `unsupportedNote`, `aiResponse`, `dialogueSegment`, `toolPanel`, `imageUploader`, `sessionSummary`, `noticeBar`, `confirmationDialog`, `closeActiveDialog`, `accordion`, `keyValueList` |
| `translationSettings.js` | the Home translation-setup form (languages, mode, outputs, volumes, voice, subtitles, start/pause/stop/test/reset) |
| `subtitleOverlay.js` | the full-screen subtitle display and its controls |

## Persian / RTL

- The shell direction comes from Settings → General → Application language:
  Persian (`fa`) and Arabic (`ar`) set `<html dir="rtl" lang="fa|ar">`; everything
  else sets `dir="ltr"`. `applyDocumentLanguage()` is the only writer; the select
  previews it, Save applies it, Cancel reverts it, `syncDocumentLanguage()` runs at
  start (`src/main.js`).
- Layout uses logical properties only (`border-inline-end`, `inset-inline-start`,
  `padding-inline-start`, `text-align: start`), so the sidebar, mobile bottom bar,
  forms, tables and panels mirror without a second stylesheet.
- Text direction is resolved **per text run**: `appendAll()` merges consecutive
  strings into one run and wraps it in `span[dir="auto"]` inside any element that
  has no explicit `dir`. Blocks therefore keep the shell direction (labels, markers,
  cells, alignment) while each sentence keeps its own reading direction — an English
  sentence keeps its full stop at the end inside the RTL shell, a Persian sentence
  reads right-to-left, and a mixed line such as
  `«Vetra» در فاز ۲، ۴۵٪ آسیب آتش کمتری میگیرد.` keeps its base direction.
- Original dialogue and translated dialogue carry `dir`/`lang` from
  `languageDirection(code)`; those blocks are never wrapped.
- Inputs and textareas use `dir="auto"`.
- Font configuration is left to the styling phase (see
  [INTEGRATION.md](INTEGRATION.md#persian-font-configuration)).

## What is not in the code, on purpose

- No styling system, theme, animations, transitions, motion, glass, glow, gradients,
  particles or 3D.
- No additional destinations, sub-pages or onboarding, subscription, social or
  account-management journeys.
- No backend, no API keys, no fake telemetry: metrics that would need a service show
  `Unsupported` and `—` instead of invented values.
