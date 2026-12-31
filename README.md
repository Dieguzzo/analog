<p align="center">
  <img src="docs/logo.png" width="327" alt="Analog™">
</p>

<p align="center"><b>Analog™, friction sold by the candela.</b><br>
<i>How much does it cost to feel something?</i></p>

<p align="center">
  <a href="https://github.com/Dieguzzo/analog/releases/latest"><img alt="Stable" src="https://img.shields.io/github/v/release/Dieguzzo/analog?label=stable&color=ffc85a"></a>
  <a href="https://github.com/Dieguzzo/analog/releases/tag/nightly"><img alt="Nightly" src="https://img.shields.io/github/actions/workflow/status/Dieguzzo/analog/nightly.yml?label=nightly"></a>
  <img alt="Android 8+" src="https://img.shields.io/badge/Android-8%2B-3ddc84">
  <a href="LICENSE"><img alt="Licence" src="https://img.shields.io/badge/code-MIT-lightgrey"></a>
</p>

<p align="center">
  <a href="https://dieguzzo.github.io/analog/">Website</a> ·
  <a href="https://dieguzzo.github.io/analog/prototipo/">Try it in the browser</a> ·
  <a href="https://github.com/Dieguzzo/analog/releases/latest">Download</a>
</p>

---

Analog™ is a speculative Android launcher. Instead of a grid of icons you get a small pixel-art room at night. To listen to music you open a drawer, pick a CD, blow the dust off and press play. To open an app you switch on an old computer and wait.

Every ritual burns a little of the candle on the desk. When it is gone the room goes dark and a new candle costs 2,99 a month. Friction comes back as a product, and products come with an exit button.

<p align="center">
  <img src="docs/intro3.png" width="200" alt="The door">
  <img src="docs/room.png" width="200" alt="The room">
  <img src="docs/music.png" width="200" alt="The music drawer">
  <img src="docs/pcon.png" width="200" alt="The computer">
</p>

## Features

- **A room, not a home screen.** Door, desk, shelf, window, computer, alarm clock and board, all pixel art lit per pixel by the candle and the window.
- **Real time, real weather.** The moon follows today's phase, clouds, rain, snow, fog and storms follow the weather where you are ([Open-Meteo](https://open-meteo.com), no account).
- **Rituals with a cost.** Music needs a CD, the dust is blown off with your breath or rubbed off, the hourglass turns with half a turn of the phone, a hand over the phone stops the alarm. Each ritual burns candle, habit makes it faster and hungrier.
- **Real apps, after the wait.** Messages, Maps, Photos, Mail and Phone on the old computer open your real apps once the loading bar is full. Start › "Tutte le app" is the exit door to everything else.
- **Sound and touch.** Synthesised foley and ambience (room, rain, thunder, the computer's hum, the clock), vibration on Android.

## Install

1. On your phone open the [latest release](https://github.com/Dieguzzo/analog/releases/latest) and download the `.apk`.
2. Open it and allow installs from your browser or file app when Android asks.
3. Press Home, choose **Analog** and **Always**.
4. To go back to your usual launcher: computer › Start › **Tutte le app** › **Cambia schermata Home**.

### Stable and nightly

| Channel | When | App name | Package |
|---|---|---|---|
| **Stable** | a tag like `v0.1.0` | Analog | `it.dieguzzo.analog` |
| **Nightly** | every push to `main` | Analog Nightly | `it.dieguzzo.analog.nightly` |

The two install side by side. Nightly is untested and can break.

## Project structure

```
prototipo/        the prototype, a single HTML file (also on GitHub Pages)
android/          the launcher: a Home activity with a WebView that serves the prototype as a secure page
docs/             logo and screenshots
index.html        the project website
.github/          build of the APK, nightly and stable releases
```

The Android app is deliberately thin. `MainActivity` registers as a Home screen, serves `prototipo/index.html` from the app's assets through `WebViewAssetLoader` (so microphone, motion sensors and battery work), and exposes a small bridge to the page: vibration, opening real apps by role, the list of all apps and a rough location for the weather.

## Build it yourself

Requirements: JDK 17, Android SDK 34, Gradle 8.9.

```bash
cp prototipo/index.html android/app/src/main/assets/index.html
cd android
gradle assembleRelease -PanalogChannel=nightly
```

## Releases

- Push to `main` → the **Nightly** workflow builds and replaces the files of the `nightly` pre-release.
- `git tag v0.1.0 && git push origin v0.1.0` → the **Release** workflow builds the stable APK and publishes it as the latest release.
- Changes are written in [CHANGELOG.md](CHANGELOG.md), versions follow [Semantic Versioning](https://semver.org).

Builds are signed with a key kept only in the repository secrets (`ANALOG_KEYSTORE_B64`, `ANALOG_KEYSTORE_PASSWORD`, `ANALOG_KEY_ALIAS`, `ANALOG_KEY_PASSWORD`), never in the code. Forks without those secrets build with the standard debug key.

## About

A project by **Diego Palazzo**, Communication Design, Politecnico di Milano. Made for the 2027 application to Aalto University, Visual Communication Design.

## Licence

Code under the [MIT licence](LICENSE). Artwork, logo and concept © Diego Palazzo, [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).
