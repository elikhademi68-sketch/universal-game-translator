# The user journey

The product has **one** journey. It is implemented end to end and can be walked
today in the browser; the steps that need a service say so in the UI instead of
pretending the service exists.

| # | Step | Where it happens in the code |
| --- | --- | --- |
| 1 | The user opens the application | `index.html` → `src/main.js` → `#/home` |
| 2 | The user arrives at Home | `src/views/home.js` |
| 3 | The user selects or searches for a game | `gameSelector()` in `src/components/selectors.js` → `actions.setGameQuery` / `actions.selectGame` |
| 4 | The user selects the platform | `gamePlatformSelector()` on Home → `actions.setGamePlatform` |
| 5 | The user chooses source and target languages | `createTranslationSettings()` in `src/components/translationSettings.js` → `actions.setConfigField` |
| 6 | The user chooses subtitles, dubbing, both or text only | `modeSelector()` + the two output switches → `actions.setConfigField('mode', …)` / `actions.setOutputFlag` |
| 7 | The user configures basic audio and translation preferences | same form: volumes, voice, subtitle size/position/visibility → `actions.setConfigField` |
| 8 | The user starts translation | `actions.startTranslation()` (validates, then the demo engine starts) → `navigate('studio')` |
| 9 | The application opens Live Studio | `src/views/studio.js` |
| 10 | The user sees live translation and subtitle information | the "Live translation" panel: subtitle preview, current segment, recent dialogue |
| 11 | The user opens AI intelligence tools inside Live Studio | the "AI tools" rail (12 panels), each rendered inline in the aside |
| 12 | The user asks about dialogue, quests, enemies, maps and mechanics | quest, enemy, brain and companion panels (demo fixtures, labelled) |
| 13 | The AI Game Continuity records available session context | `state.sessions` written by `actions.stopTranslation`, shown in Home → AI Game Continuity Engine and Live Studio → AI Game Continuity |
| 14 | The user stops or pauses translation | `actions.pauseTranslation` / `actions.resumeTranslation` / `actions.stopTranslation` |
| 15 | The user returns to Home and reads the previous session summary | Home → "Previous session" card (`sessionSummary()`) |
| 16 | The user changes preferences in Settings | `src/views/settings.js` → `actions.setSettingsField`, `saveSettings`, `cancelSettings` |

## Alternate branches inside the same journey

These are not separate journeys; they are the same journey entered at a different
point, and they live inside the three destinations:

- **Manual game entry** (step 3 variant): "Add a game that is not listed" →
  title + platform + optional version → `actions.submitManualGame()`, which
  validates, prevents duplicates and selects the game.
- **Resume a session** (after step 15): "Continue this game in Live Studio" →
  `actions.resumeSession(id)` restores the game, its platform and the stored
  dialogue segments, then opens Live Studio with the translation stopped.
- **Full-screen subtitle display** (during steps 9–14): Live Studio →
  "Full-screen subtitles" → `actions.openOverlayDisplay()`. Subtitles only, with a
  "Show controls" pill for text size, background darkness, position and show
  original. `Close subtitle display` or `Escape` leaves it; the session keeps
  running.
- **Multi-device subtitles** (during steps 9–14): Live Studio →
  "Multi-device Subtitles" → relay address, mirror targets, saved displays, and
  the account-link status rows. Stored locally; no relay server exists, so
  "Test connection" answers honestly that nothing replied.
- **Editing a translation** (during step 10): "Correct this translation" on a
  segment → `actions.saveCorrection()` marks the segment `corrected` locally.
- **Deleting history or the dictionary** (inside step 16): both ask for
  confirmation (`confirmationDialog`) and only then clear the data.

## What the journey deliberately does not contain

No onboarding, no subscription or paywall, no sign-in, no account management, no
social or community journey, no referral, no settings wizard, no tour, no empty
"dashboard". The three destinations and the steps above are the whole product.
