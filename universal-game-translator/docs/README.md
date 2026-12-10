# Documentation

Universal Game Translator — independent UI for AIGAMERIA.

| Document | Read it for |
| --- | --- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | How the app is built: shell, routing, store, render cycle, persistence, component layers, file responsibilities, styling contract |
| [USER-JOURNEY.md](USER-JOURNEY.md) | The one intended user journey, step by step, and where each step lives in the code |
| [FEATURES.md](FEATURES.md) | Every screen, panel, field and control, each marked as local, demo or backend-dependent |
| [TESTING.md](TESTING.md) | What has been verified in a browser, with quotes, and what has not been verified or cannot be |
| [INTEGRATION.md](INTEGRATION.md) | Integration boundaries for a later AIGAMERIA connection: game context, translation config, engine, AI tools, sessions, relay, overlay, account links |
| [CHANGELOG.md](CHANGELOG.md) | Commit history and what each commit added |

Short version of the product:

- Three destinations only: **Home**, **Live Studio**, **Settings** (`#/home`, `#/studio`, `#/settings`).
- No visual design, no animation, no dependencies, no build step, no backend.
- Everything that needs a service is labelled as demo or unsupported in the UI itself.
- Persian/RTL is structurally supported: the shell mirrors, text direction is resolved per text run, and mixed Persian/Latin lines keep their order.
