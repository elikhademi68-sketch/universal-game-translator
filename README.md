# Universal Game Translator

Independent product UI for AIGAMERIA. This repository contains the **UI structure and
user journey only**: no visual design, no animation, no backend.

The whole product has three destinations and nothing else:

| Destination | Contains |
| --- | --- |
| **Home** | Game selection, translation setup, engine status, AI Game Intelligence (11 expandable panels, including the AI Game Continuity Engine and the Universal Game Brain) |
| **Live Studio** | Live translation panel plus 12 contextual AI tool panels (voice, scanner, quest, enemy, build, choices, exploration, achievements, companion, co-op, multi-device subtitles, continuity) |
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

## Persian / RTL readiness

- The shell direction comes from the application language (Settings → General):
  Persian (`fa`) and Arabic (`ar`) set `<html dir="rtl" lang="fa|ar">`, everything
  else sets `dir="ltr"`. `applyDocumentLanguage()` / `syncDocumentLanguage()` in
  `src/state.js` are the only place that touches the document direction; saving
  settings applies it, Cancel reverts it, and the app language select previews it
  immediately.
- Layout uses logical properties (`border-inline-end`, `inset-inline-start`,
  `padding-inline-start`, `text-align: start`), so the sidebar, mobile bottom bar,
  form controls and panels mirror in RTL without a second stylesheet.
- Direction is resolved per text run, not per block: every string child rendered by
  `appendAll()` in `src/components/dom.js` becomes an inline
  `span[dir="auto"]`. The block keeps the shell direction, so headings, labels,
  table cells and list markers stay mirrored (a bullet stays next to its sentence, a
  label stays beside its value), while each text keeps its own reading direction —
  English copy keeps its full stop at the end inside the RTL shell and Persian reads
  right-to-left. A block that carries an explicit `dir` is never wrapped: original
  dialogue uses its source language's direction and translated dialogue the target
  language's (`languageDirection(code)` in `src/data/catalog.js`), so a mixed line
  such as «Vetra» در فاز ۲، ۴۵٪ … keeps its base direction. The subtitle preview
  states its text direction in its header line.
- Text inputs and textareas use `dir="auto"`, so English typed in the RTL shell
  stays LTR and Persian stays RTL.
- Mixed-content demo line for visual checks: "Vetra takes 45% less fire damage in
  phase 2." and its Persian translation «Vetra» در فاز ۲، ۴۵٪ آسیب آتش کمتری می‌گیرد.
  (last entry of `DEMO_SCRIPT`). Run a translation with Persian selected to see it in
  Live Studio.
- **SRT / ASS:** this UI has no subtitle file import, parsing or export, so there is
  nothing file-level to test. Subtitle handling was verified at the text level only:
  Persian cues, mixed Persian/Latin cues with digits, and multi-sentence cues in the
  subtitle preview and the dialogue list.
- **Font configuration (for the styling phase):** the UI only sets `lang`/`dir`
  hooks. A designer should add a Persian-capable stack for
  `html[lang="fa"], html[lang="ar"]`, for example
  `"Vazirmatn", "IRANSansX", "Noto Sans Arabic", Tahoma, sans-serif`, load the
  variable font in the shell, and keep `font-feature-settings` per font. Shaping
  (joining forms, Persian digits) is done by the platform text engine and must not
  be re-implemented in CSS. All strings stay in `dir="auto"`/`.bidi-text` blocks so
  the font swap cannot change text order.

## Game catalog

`SUPPORTED_GAMES` in `src/data/catalog.js` is the only place a game is defined.
To add one, append an entry:

```js
{ id: 'unique-id', title: 'Game title', platforms: ['pc', 'playstation'], version: '1.0.0' }
```

Selection, search, duplicate prevention, platform choices and session labels all read
this array, so no component changes are needed. `normalizeGame()` gives manually
entered games the same shape, `findGameByTitle()` powers duplicate prevention, and
`gameCatalogIssues()` reports duplicate ids/titles or missing platforms if called
from the console. The selected platform is part of the game context and is written
into every session summary.

## Multi-device subtitles and account links

The UI supports the journey but cannot perform it in a browser:

- **Steam / PlayStation Network / Xbox** — none can be linked here, and none of
  them exposes the console's audio or dialogue. `ACCOUNT_LINKS` in
  `src/data/catalog.js` lists each one with the reason it is unavailable; the rows
  in Settings → Accounts & devices and Live Studio → Multi-device Subtitles are
  read from that array. `actions.requestAccountLink` only explains the limitation.
- **Local relay between devices** — showing the same translated subtitles on a
  phone, a TV and a monitor at the same time needs a relay server on a computer or
  NAS on the same network. A browser page cannot open a listening server, so
  `state.relay` (`address`, `enabled`, `mirrorTv`, `mirrorPhone`, `devices`) is a
  stored preference, `relay.status` stays `Unsupported`, and
  `actions.testRelay` reports that nothing answered instead of pretending a
  connection exists. The relay is the AIGAMERIA-side integration point: it would
  receive the cue from the game machine and push the subtitle channel to every
  paired display, including this phone.
- Console audio capture, speech recognition, translation and TTS still have to run
  on a device with access to the console audio (capture card / loopback), which is
  outside this web app.

## Full-screen subtitle display

Live Studio → **Full-screen subtitles** shows the translation directly, like a
subtitle overlay app (Closesub style). It opens as subtitles only — speaker, original
line and the translated line over a dimmed background — with a single "Show
controls" pill; the controls (text size, background darkness, position, show
original) open in a panel whose exit buttons sit at the top.

`src/components/subtitleOverlay.js` renders it; `state.overlay` holds `scale`,
`background`, `showOriginal` and `controlsVisible`, and size, background and "show
original" are stored on the device. While it is open the app behind it is hidden
(`body.overlay-display-open`), so page text never shows through the cue.

What it can and cannot do:

- It covers the **app window**, and asks for browser fullscreen when a user gesture
  allows it (`actions.openOverlayDisplay`). If fullscreen is refused, the display
  says so inside its own panel and still fills the app window.
- A browser cannot draw over another application. Showing subtitles *on top of a
  console or PC game* needs the desktop build's transparent always-on-top window, or
  a TV / second screen fed by the local relay (see the section above).
- The subtitles are the same **labelled demo fixtures** as the rest of the app: no
  audio is captured and no translation service is connected.

## Integration boundaries (for a later AIGAMERIA connection)

- **Game context** — `state.activeGame` (`{id, title, platforms, platform, version}`); set by `actions.selectGame` and `actions.setGamePlatform`.
- **Translation configuration** — `state.config` (source/target language, mode, outputs, volumes, voice, subtitle prefs).
- **Engine** — `src/services/translationEngine.js`. `ENGINE_CAPABILITIES` is the single place where capture, recognition, TTS, overlay and backend support are declared; `describeEngine(state)` builds the status rows from those flags.
- **AI tools interface** — `src/services/aiService.js`: `askAI`, `brainSearch`, `companionReply`, `aiServiceResult`. Replace the bodies, keep the return shapes (`{ok, source, title, body, items}`).
- **Session context** — `state.sessions` entries (`gameId`, `startedAt`, `durationSeconds`, `segmentCount`, `mode`, languages, `summary`, `segments`).

Answer new backend requests with an explicit error while a capability flag is `false`, rather than implying a service exists.
