# Testing

## What was tested, and how

There is **no automated test runner** in this repository: no `package.json`, no
Playwright, no Node script, no shell on the device the work was done from. No
dependency was added for tests. Verification was done by walking the published
preview in the app's browser tool, at two viewports:

- **phone**: 404 × 690 CSS px (the tool's smallest viewport)
- **desktop**: 1280 × 800 CSS px

**Tablet width (≈ 834 px) was not walked in a browser.** It is covered only by the
`@media (max-width: 900px)` and `@media (max-width: 760px)` breakpoints in
`styles.css`, which put Live Studio's two columns into one column and stack
definition lists.

Every pass reported **no uncaught script errors**. The tool has no console log view,
so "no console error" means the browser surfaced no script error during the
interactions, not that the network/devtools log was inspected.

## Verified

Journey, both directions:

- Home → search `witcher` filters the list → Select → active-game banner and
  recently played update.
- Source and target language change; the auto-detect switch follows the source select.
- Translation mode radios keep the subtitle/dubbing switches consistent.
- Start translation opens Live Studio with `RUNNING` / `DEMO DATA`; segments arrive.
- Pause → `PAUSED` and the banner reads "Translation paused. Resume when you are
  ready to continue."; Resume → running again.
- Stop → `READY` / `RECORDED LOCALLY` and the session notice.
- Back to Home → "Previous session" card with formatted values
  (`Language pair: English → Persian`, `Mode: Subtitles + AI dubbing`,
  `Recorded length: 8m 34s`, `Platform: Nintendo Switch`).
- "Continue this game in Live Studio" restores the stored dialogue segments
  (Recent dialogue > 0) with the translation stopped.
- Settings → change default translation language → Save returns Home and the
  configuration line reflects it; Cancel discards.

Persian / RTL:

- Settings → application language = Persian mirrors the shell (sidebar on the right,
  bottom bar mirrored, controls mirrored), flips back to LTR on English, and survives
  a reload.
- Bullets stay next to their sentence and each label/value pair stays in one row in
  RTL, after moving text direction to per-run spans.
- In Live Studio the mixed demo cue renders correctly:
  `«Vetra» در فاز ۲، ۴۵٪ آسیب آتش کمتری میگیرد.` right-aligned, `«Vetra»` at
  the right, `۴۵٪` intact, no reversed digits; the preview header states
  `Text direction: RTL`.
- The English original stays left-aligned with its full stop at the end inside the
  RTL shell.

Forms, panels, dialogs:

- Empty required game title → "Enter a game title to add it."; valid add selects the
  game and labels it as a manual entry.
- Duplicate title → "That game is already in the list."
- Empty shortcut → "Start/stop translation needs a shortcut." and Save is disabled;
  restoring the value re-enables Save.
- Delete history / clear dictionary open a confirmation dialog; `Escape` or `Cancel`
  closes it; navigating to another destination closes it too.
- Full-screen subtitle display: opens subtitles-only with a "Show controls" pill, the
  page behind is hidden, positions top/bottom are correct, maximum text size is not
  clipped, Hide/Show controls work, Close returns to Live Studio with the session
  still running, `Escape` also closes it.
- Multi-device Subtitles: relay rows, add/remove display, "Test connection" answers
  "No relay server answered at … Nothing was sent.", account-link rows are labelled
  "Not linkable here" with the reason, and the relay address edited in Settings is
  the one the panel shows.
- No dead buttons were found; disabled states are real (Start without a game, Scan
  without an image, Send with an empty field, Resume/Stop when not running, Selected
  game rows).
- No horizontal overflow was seen at 404 px or 1280 px on Home, Live Studio,
  Settings or the subtitle display.

## Not verified, and why

- **Tablet viewport**: the browser tool offers only phone and desktop.
- **Real audio capture, speech recognition, translation, speech synthesis, overlay
  window, global hotkeys, game APIs**: there is no backend, so there is nothing to
  test; the UI reports them as unsupported.
- **SRT / ASS**: the UI has no subtitle file import, parsing or export, so there is
  no file-level behaviour to test. Subtitle handling is verified at text level only
  (Persian cues, mixed cues with digits, multi-sentence cues).
- **Image upload analysis path** (choosing a real file): the automated browser could
  not set a file on `<input type="file">`, so only the disabled state and the
  empty state were verified there; the preview, remove button and scan result were
  verified from the same code path in earlier manual passes.
- **Browser fullscreen**: refused in the test browser; the refusal message inside the
  display was verified instead.

## Re-walking it

1. Run the app (app's Run/preview, or any static server serving the repository
   root) and open it at `#/home`.
2. Pick a game, set target language to Persian (local demo fixtures).
3. Start translation, wait a few seconds, open "Full-screen subtitles" and "AI tools".
4. Pause/Resume, Stop, Back to Home, read the session summary.
5. Settings → application language Persian, check the mirroring; switch back.
6. Phone width: repeat and watch for horizontal overflow.

A future Playwright suite would need a `package.json` and a dev server; the three
things worth automating first are the journey above, the RTL direction assertions
(`html[dir]`, computed direction of `.bidi-text` blocks) and the form validations.
