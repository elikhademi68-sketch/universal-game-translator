# Integration boundaries

The product is independent from AIGAMERIA-Hub. Everything below is the seam where a
later connection goes; nothing in this repository performs it.

## 1. Game context

- Shape: `state.activeGame = { id, title, platforms, platform, version, profile?, custom? }`.
- Writers: `actions.selectGame`, `actions.setGamePlatform`, `actions.resumeSession`.
- Reader: every panel title, session summary, engine status and AI demo heading.
- Source of truth today: `SUPPORTED_GAMES` plus manually entered games
  (`normalizeGame`), both in `src/data/catalog.js` / `src/state.js`.
- A game integration would replace the "reference profile" note with a real
  detection result and could fill `version` automatically. Nothing else in the UI
  needs to change; the platform select is already part of the game context.

## 2. Translation configuration

- Shape: `state.config` — `sourceLanguage`, `targetLanguage`, `autoDetectSource`,
  `mode` (`subtitles` | `dubbing` | `subtitles_dubbing` | `text`),
  `subtitlesEnabled`, `dubbingEnabled`, `originalVolume`, `translatedVolume`,
  `voiceId`, `voiceEmotion`, `speechSpeed`, `voicePitch`, `subtitlePrefs`.
- A translation service would read this object and produce the segments the demo
  engine produces today (`pushDemoSegment` in `src/state.js`).
- Language support is explicit: `DEMO_FIXTURE_TARGETS = ['fa']` means only Persian
  has local fixtures; the selector groups the rest under "needs a translation
  backend" instead of implying support.

## 3. Engine

`src/services/translationEngine.js` is the single declaration of what exists:

| Flag | Today | A backend must provide |
| --- | --- | --- |
| `gameIntegration` | false | game session detection and metadata |
| `audioCapture` | false | console/PC audio capture (capture card or loopback) |
| `audioOutput` | false | mixed output the translator can read |
| `speechRecognition` | false | ASR producing timed utterances |
| `textToSpeech` | false | generated voice per character |
| `translationBackend` | false | MT service returning `{source, target, text}` |
| `subtitleOverlayWindow` | false | always-on-top overlay window (desktop) |
| `externalDisplayOutput` | false | relay player on TV/monitor/phone |
| `localRelayServer` | false | LAN relay server on a computer/NAS |
| `accountLinking` | false | Steam/PSN/Xbox account links |
| `latencyMeasurement` | false | measured round-trip latency |

`describeEngine(state)` builds the twelve status rows from those flags. When a flag
becomes true, change the flag and its row in one place; the UI then reports the new
capability. Never answer a request with invented data while a flag is false.

The demo engine currently lives in `src/state.js` (`startTranslation`,
`pushDemoSegment`, 4-second interval, `DEMO_SCRIPT`). Replacing it means calling a
real service and pushing real segments into `state.engine.segments` with the same
shape: `{ id, speaker, original, sourceLanguage, detectedSource, targetLanguage,
translation, translationStatus, audioStatus, at, corrected }`.

## 4. AI tools

`src/services/aiService.js` is the boundary:

- `askAI({question, kind})` → `{ ok, source, title, body, items }`.
- `brainSearch(query)` → `{ ok, source, body, items }`.
- `companionReply({message, personality, style, gameTitle})` →
  `{ role, source, text }`.
- `aiServiceResult('scan' | 'exploration')` → demo analysis.

All four return `source: 'demo'` today, and the UI renders that as a badge. Replace
the bodies, keep the shapes; the panels then show real answers without any view
changes. `AI_CAPABILITIES.connected` is `false` and should become `true` only when a
model is actually reachable.

## 5. Session context

- Shape: `state.sessions[] = { id, gameId, gameTitle, platform, startedAt, endedAt,
  durationSeconds, segmentCount, mode, sourceLanguage, targetLanguage, source:
  'local', summary: string[], segments: [...] }`.
- `source: 'local'` and the summary text state clearly that the data was recorded by
  this app. Save-game data (location, quests, inventory) is shown separately and
  labelled as demo fixtures (`CONTINUITY` in `src/data/fixtures.js`).
- A save-game integration would fill the "Demo story context" block from the game
  instead of `fixtures.js`, and could restore a real position in the game.

## 6. Local relay (multi-device subtitles)

Today: `state.relay` (`address`, `enabled`, `mirrorTv`, `mirrorPhone`, `devices`,
`draft`, `status`) with `ugt.relay.v1` persistence. `actions.testRelay` reports that
nothing answered; no request is sent anywhere.

A future relay would be a small server on a computer or NAS on the same LAN:

- The machine that captures the game audio sends each cue to the relay.
- The relay keeps the latest cue and pushes it to every paired display:
  `{ speaker, original, translation, targetLanguage, at }`.
- A phone or TV opens the display as a client of the relay and renders the cue
  exactly like `src/components/subtitleOverlay.js` does today.
- Pairing needs a device list with a shared token; `state.relay.devices` already
  holds the display names and roles (`tv`, `monitor`, `phone`, `tablet`).
- A browser page cannot open a listening socket, which is why this part must be a
  separate app. The UI's address field, mirror switches and "Test connection"
  already match this design.

## 7. Full-screen subtitle display

`src/components/subtitleOverlay.js` renders inside the app window and asks for browser
fullscreen. It cannot draw over another application.

- Desktop build: a transparent, always-on-top, click-through window using the same
  component and `state.overlay` preferences would give the real overlay behaviour.
- A TV or second screen receives the same cues through the relay above.
- Persian font and shaping notes are in the next section.

## 8. Account links (Steam / PlayStation / Xbox)

`ACCOUNT_LINKS` in `src/data/catalog.js` lists each one with the reason it cannot be
linked from this app:

- **Steam** — Web API needs a server-held key and a Steam ID; returns profile and
  library data, never game dialogue or audio.
- **PlayStation Network** — no public API for third-party apps.
- **Xbox / Microsoft** — needs a Microsoft developer account and approval; gives
  profile data, not the console audio stream.

`actions.requestAccountLink` only explains the limitation. A future integration needs a
server, an approved app registration per platform, and it would still not deliver game
audio: that stays with the capture path in §3.

## Persian font configuration

The UI sets `lang`/`dir` only. For the styling phase:

- Add a Persian-capable stack, for example
  `html[lang="fa"], html[lang="ar"] { font-family: "Vazirmatn", "IRANSansX",
  "Noto Sans Arabic", Tahoma, sans-serif; }` and load the variable font in the shell.
- Keep `font-feature-settings` per font (for example Persian digits) rather than
  re-implementing shaping in CSS.
- Do not wrap text in a font that changes bidi order: text stays in
  `span[dir="auto"]` / `.bidi-text` blocks or in blocks with an explicit `dir`.
