# Features and controls

Status legend:

- **local** — works in the browser and is stored on the device.
- **demo** — UI works, content comes from local fixtures and is labelled in the UI.
- **backend** — the control exists and reports honestly that a service is required;
  nothing is faked.

## Home

### Game selection (`gameSelector`)

| Control | Status | Notes |
| --- | --- | --- |
| "Search games" text field | local | filters the catalog and manually added games |
| Game list (10 catalog games, cover placeholder, title, platforms, version, profile) | local | `SUPPORTED_GAMES` in `src/data/catalog.js` |
| "Select" / "Selected" button per game | local | `actions.selectGame`, writes `ugt.game-state.v1` |
| "Recently played" list (max 4) | local | persisted with the active game |
| "Add a game that is not listed" disclosure: title (required), platform, version | local | `actions.submitManualGame`, duplicate prevention by normalized title |
| "Platform for this game" select (active game only) | local | limited to the profile's platforms; a manual game accepts any platform |
| Active-game summary (cover, platforms, version, coverage note) | local | states "no game integration" for every game |

### Translation setup (`createTranslationSettings`)

| Control | Status | Notes |
| --- | --- | --- |
| Source language select | local | "Auto-detect" plus 13 languages |
| Auto source detection checkbox | local | tied to the source select; detection itself needs speech recognition |
| Target language select | local | grouped: Persian = local demo fixtures, others = needs a backend |
| Translation mode radios (4) | local | Subtitles only / AI dubbing only / Subtitles + dubbing / Text only |
| Translated subtitles switch | local | keeps the mode consistent |
| AI dubbing switch | local | keeps the mode consistent; no speech synthesis exists |
| Voice selection select | local | placeholder for future TTS |
| Original audio volume, translated audio volume | local | 0–100 % |
| Subtitle font size, position, show original, show translation | local | drive the preview and the full-screen display |
| Start translation | local + demo | validates, starts the demo engine, opens Live Studio |
| Pause / Resume translation | local | toggles the demo engine interval |
| Stop translation | local | records the session summary |
| Test audio | backend | reports that no audio backend is connected |
| Reset configuration | local | restores `DEFAULT_CONFIG` |

### Translation engine status (`statusTable` + `describeEngine`)

Twelve rows, each with a status label from a fixed set (Ready, Running, Paused,
Error, Unsupported) plus a source badge (Demo data, Reference data, Recorded
locally) and a detail line: game detection, audio input, audio output, translation
engine, speech recognition, text-to-speech, subtitle engine, network, local subtitle
relay, external displays, game account linking, current translation latency.
Latency shows `—`, never an invented number.

### AI Game Intelligence (11 expandable panels)

| Panel | Status | What works now |
| --- | --- | --- |
| Story Companion | demo | local story-context fixtures, opens the companion in Live Studio |
| Quest Interpreter | demo | opens the quest panel in Live Studio |
| Dialogue Decision Intelligence | demo | opens the choice simulator |
| Personal Game Dictionary | local | add a term + note, remove a term, persisted |
| Visual Game Intelligence | demo | opens the world scanner |
| Spoiler Protection | local | three levels, filters the choice simulator |
| Character Voice Intelligence | demo | opens the voice panel |
| Learn While Playing | demo | labelled vocabulary fixtures |
| Community Translation Intelligence | demo | read-only labelled community entries |
| AI Game Continuity Engine | local + demo | recorded sessions with date, dialogue count, store; story facts are demo |
| Universal Game Brain | demo | search local knowledge entries; "Ask AI" returns a labelled demo answer |

### Previous session card

Appears after a session ends: game, started time, language pair, mode, platform,
dialogue segment count, recorded length, three summary bullets, and
"Continue this game in Live Studio".

## Live Studio

### Live translation panel

Subtitle preview (position, size, text direction), current segment (speaker, original
with source direction, translation with target direction, translation status, audio
status), Pause/Resume, Stop, "Correct this translation" (inline editor with save and
cancel), and the list of recent segments (max 12).

### AI tools (12 contextual panels)

| Tool | Status | Contents |
| --- | --- | --- |
| AI Voice & Dubbing | local + backend | character, original/generated voice, voice select, emotion, speed, pitch, balance, enable switch, "Preview voice" (reports no synthesis) |
| World Scanner | demo | image upload with preview, question field, "Scan image" (disabled without an image), fixture analysis: objects, text, symbols, location, suggestions |
| Smart Quest Interpreter | demo | quest, description, completed and remaining objectives, required items, locations, failure conditions, suggested action, "Ask about the quest" |
| Boss & Enemy Intelligence | demo | identification, type, weaknesses, resistances, attack patterns, equipment, strategy, confidence/source, "Ask about the enemy" |
| Build Intelligence | demo | current build, recommended build, comparison, explanation |
| Choice Simulator | demo | original dialogue, choices with consequences, relationship and quest effects, confirmed vs predicted badges, spoiler level filter |
| Exploration Intelligence | demo | map/screenshot upload, known and hidden locations, secrets, collectibles, suggestions, confidence |
| Achievement Hunter | demo | available, completed, hidden, missable, progress, suggested next |
| Personal AI Companion | demo | personality, response style, voice, conversation history, ask field, clear conversation |
| Co-op Intelligence | local + backend | multiplayer mode, members with role and language, add/remove member, objective, tactical recommendations, chat translation (reports no backend) |
| Multi-device Subtitles | local + backend | relay address, enable switch, TV/monitor mirror, phone mirror, saved displays with add/remove, "Test connection", account-link status rows |
| AI Game Continuity | local + demo | previous session summary, stored dialogue count, resume context, session history list, story-context fixtures |

### Full-screen subtitle display (`subtitleOverlay.js`)

Subtitles-only display: status line, speaker, original line, translated line, dimmed
background; "Show controls" pill; controls for text size (80–130 %), background
darkness (0–100 %), position (top/middle/bottom), show original; "Hide controls"
and "Close subtitle display" at the top of the panel; `Escape` closes it. Size,
background and "show original" are stored. The app behind is hidden while it is open.

## Settings (one page, eight groups)

| Group | Fields | Status |
| --- | --- | --- |
| General | application language (drives RTL), default translation language, startup behaviour, default platform | local |
| Audio | input device, output device, microphone, speaker, capture source, voice preference | local preferences; no capture |
| Subtitles | default language, font size, position, show original, show translated | local |
| Overlay | enable, position, visibility, hotkey, always on top | local preference; overlay window needs the desktop build |
| Shortcuts | start/stop, pause/resume, show/hide overlay, open companion, screenshot, open Live Studio | local, validated: non-empty and unique |
| Performance | quality, low latency mode, resource usage, background processing | local preference; latency cannot be measured |
| Privacy | audio capture permission, screenshot permission, keep history, memory retention, delete history, clear dictionary | local, deletions ask for confirmation |
| Accounts & devices | Steam / PlayStation Network / Xbox rows with the reason each cannot be linked, local relay address, enable switch, "Test relay connection" | backend |

## Reusable components

`gameSelector`, `activeGameSummary`, `gamePlatformSelector`, `languageSelector`,
`modeSelector`, `spoilerSelector`, `translationSettings`, `statusIndicator`,
`statusTable`, `dialogueSegment`, `aiResponse`, `imageUploader`, `sessionSummary`,
`toolPanel`, `field` (label + control + hint + error), `confirmationDialog`,
`accordion`, `noticeBar`, `emptyState`, `badge`, `sourceBadge`, `definitionList`.

Every form control has: a correct input type, a visible label, a sensible default,
required-field and format validation where it applies, an inline error, an empty state
when there is no data, a disabled state where an action is not possible, and a
save/cancel behaviour through the actions it calls.
