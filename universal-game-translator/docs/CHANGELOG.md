# Changelog

The project starts at `f8f4461`; there is no earlier history.

## `e79abdd` — Full-screen subtitle display (Closesub-style direct view)

- `src/components/subtitleOverlay.js`: subtitles-only display (status, speaker,
  original, translation), "Show controls" pill, controls for text size (80–130 %),
  background darkness, position and show-original, "Hide controls" and "Close
  subtitle display" at the top of the panel.
- `state.overlay` + `ugt.overlay-display.v1`; `actions.openOverlayDisplay`,
  `closeOverlayDisplay`, `setOverlayDisplayField`,
  `toggleOverlayDisplayControls`; browser fullscreen request with an honest refusal
  message inside the panel.
- The app behind is hidden and its scrolling locked while the display is open
  (`body.overlay-display-open`); `Escape` closes it.
- `appendAll()` merges consecutive strings into one run before the `dir="auto"`
  wrapper, so sentences built from several parts keep their order in RTL.

## `64a93dd` — Multi-device subtitles relay UI and account-link status rows

- Live Studio tool "Multi-device Subtitles": relay address, enable switch,
  TV/monitor and phone mirroring, saved receiving displays with add/remove,
  "Test connection" that reports nothing answered.
- Settings group "Accounts & devices": Steam, PlayStation Network and Xbox rows with
  the reason each cannot be linked, plus the relay address and its test button.
- `state.relay` + `ugt.relay.v1`, `DISPLAY_ROLES`, `ACCOUNT_LINKS`.
- Twelve engine rows (relay, external displays, account linking added).
- The narrow Live Studio column stacks label above value instead of breaking words.

## `bee0505` — Persian-ready UI, RTL shell, catalog audit

- `<html lang/dir>` follows the application language; saving applies it, Cancel
  reverts it, the select previews it.
- Logical CSS properties throughout; per-text-run direction (`span[dir="auto"]`),
  explicit `dir` for dialogue, `dir="auto"` inputs.
- Platform is part of the game context; manual games accept any platform.
- `normalizeGame`, `findGameByTitle`, `gameTitleKey`, `gameCatalogIssues`.
- Language selector groups demo-ready (Persian) apart from backend-dependent
  languages.
- Session summary and continuity panels separate "recorded by this app" from
  "demo story context".
- Fixed after browser review: raw enum values in summaries, blank overlay position
  select, duplicated status badges, mid-word table breaking, unpersisted game
  context, run-together meta text, Settings silently overriding the Home target
  language, stretched manual badge, empty resumed panel, stale pause banner, dialog
  outliving navigation.

## `f8f4461` — UI structure and user journey

- Shell with three destinations, hash routing, focus restore, dialog cleanup.
- Home: game selection, translation setup, engine status, 11 AI Game Intelligence
  panels (recorded continuity + Universal Game Brain).
- Live Studio: live translation panel and 11 contextual AI tools.
- Settings: seven groups with draft, validation and confirmation dialogs.
- Demo engine with labelled fixture dialogue, demo AI answers, honest engine
  capabilities, `README.md`.
