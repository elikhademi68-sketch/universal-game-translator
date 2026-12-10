# petrosub

One page. The hub has two buttons, Set up and START LIVE. Set up opens a single glass
popup that walks through the five steps: source, display, connection, live controls
and game. Zero build, zero dependencies.

## Open it

Serve the repository root over http, for example `python3 -m http.server`, then open
`http://localhost:8000/`. The earlier Universal Game Translator app is unchanged in
`universal-game-translator/`.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Hub with two buttons, the status line and the popup |
| `styles.css` | Liquid glass buttons and popup, scan-line hologram, reduced-motion rule |
| `src/main.js` | State, the five steps, pairing window, START LIVE, language switch |
| `src/particles.js` | Drifting particle background on a canvas |
| `src/icons.js` | Line icons used as button backgrounds (generic, not brand marks) |
| `src/i18n.js` | English and Persian strings |
| `src/data.js` | Game list; add a game with one `{ id, title }` entry |

## What works and what is not connected

| Area | Status |
| --- | --- |
| Source, display, TV brand, subtitle output, game, switches, subtitle size | Works; saved on the device (`petrosub.v2`) |
| Game search over the whole catalogue (235 games) | Works; `src/data.js` holds the titles, the id is generated from each title |
| LibreTranslate translation (open source, Argos models) | Works when a server answers; defaults to public mirrors, a custom address can be set in Live controls |
| Open-source voice server (Piper / Coqui HTTP) | Works when a server answers and returns audio; otherwise the device's Persian voice is used |
| Set up popup with Back, Next, Close; START LIVE and STOP | Works |
| 8-digit code entry, 5-minute window, format check | Works; the code is only checked for format |
| Pair | Accepts a well-formed code, then says no console is linked. Nothing is paired |
| Sony sign-in, console address check, Google TV connection | Not connected; the UI says so |
| Screen capture, on-screen translation, game detection, game-audio dubbing | Not connected |

## Translation and voice services

Translation tries, in order: your own server, open-source **Lingva** instances,
open-source **LibreTranslate** mirrors, and finally the free **MyMemory** service.
The result line says which one answered, so MyMemory is never presented as open
source. If none answers, the note says so instead of inventing a translation.

- **Own server** (recommended, removes keys and CORS limits): run
  `docker run -p 5000:5000 libretranslate/libretranslate`, then set
  `http://<your-ip>:5000` in Live controls → Open-source services. This server is
  used alone, without fallbacks.
- **Voice**: a Piper or Coqui HTTP endpoint that returns `audio/*` for
  `{ text, language: 'fa' }`. Leave it empty to use a Persian voice installed on
  the device. Nothing is sent anywhere when the field is empty.

## Android, Android TV and iOS

Three builds from one source: the same `index.html`, `styles.css` and `src/` files.

1. **Installable web app (PWA, Android phones and tablets)** — open the site in
   Chrome, menu → **Add to Home screen / Install app**. It uses
   `manifest.webmanifest`, the generated icons, and `sw.js` as an offline shell
   (network first, cache as fallback). Android TV browsers do not support PWA
   installation reliably, so use the APK there.
2. **APK for Android and Android TV** — one debug APK installs on both. It is a
   WebView wrapper in `android/`; the same icons, banner and D-pad support. Build
   it in **GitHub → Actions → "Android APK" → the newest run → Artifacts →
   `petrosub-android-debug`**.
3. **iOS app (SwiftUI)** — `ios/petrosub.xcodeproj` wraps the same web UI in a
   `WKWebView`, served from `petrosub://localhost` so `localStorage` keeps the
   setup between launches, with the web files copied into the app at build time.
   Build it for a simulator in **Actions → "iOS app" → the newest run → Artifacts →
   `petrosub-ios-simulator`**, or open the project in Xcode:

   ```
   open ios/petrosub.xcodeproj
   ```

   Pick your team under **Signing & Capabilities** (bundle id `app.petrosub`) and run
   on a connected iPhone or iPad. Requires iOS 16 or newer. The page keeps clear of
   the notch and home indicator (`viewport-fit=cover` plus safe-area padding).

Installing the APK:

- Phone: allow installing from unknown sources, open the downloaded
  `app-debug.apk`, install, then open **petrosub**.
- Android TV: enable **Developer options → USB debugging** (or use the *Downloader*
  app to fetch the APK link), then either
  `adb connect <tv-ip>:5555 && adb install -r app-debug.apk`, or open the APK from
  *Downloader*. petrosub appears in the TV launcher with its banner.
- Requirements: Android 8 (API 26) or newer. TV navigation uses the D-pad: arrows
  move the visible focus ring, the centre button activates. Back closes the setup
  popup first, then leaves the app.
- The APK loads the web app from `https://appassets.androidplatform.net/assets/www/`
  (a WebView asset origin, so `localStorage` and the service worker work) and
  allows plain `http` to servers on your own network, such as a LibreTranslate or
  Piper address from Live controls. The iOS app allows the same plain `http`
  addresses through App Transport Security.

What the mobile builds do not add: console audio capture, screen capture, PSN
sign-in, a relay server. Those stay as described above and the app says so in its
own UI.

## Notes

- Button backgrounds use simple generic icons. Replace the values in `src/icons.js`
  with approved brand assets when they are available.
- A browser cannot draw over a console's screen. Subtitles on a TV need a relay on a
  computer or NAS on the same network.
