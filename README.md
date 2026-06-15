# Snackwing

A five-level Phaser platformer about a hungry baby dragon who eats magical foods to unlock double jump, fire breath, and gliding. The campaign ends with a boss fight against the Sugar Baron.

Progress is saved automatically in browser storage after collecting food, unlocking a power, reaching a checkpoint, or completing a level. The title screen can continue the saved game or start over.

## Run

```bash
npm install
npm run dev
```

## Controls

- `A/D` or arrow keys: move
- `Space`: jump, double jump, and glide
- `F`: breathe fire after eating the pepper
- `Esc`: pause
- `N` on the title screen: erase progress and start a new game

In the final encounter, dodge the Sugar Baron's projectiles and hit him six times with fire breath to reveal the royal cake.

## Checks

```bash
npm test
npm run build
```

## Windows desktop builds

The desktop edition uses Electron and stores progress in the same browser
`localStorage` format as the web build.

```bash
npm run app
npm run dist:win
```

`npm run app` builds and opens the production desktop app. `npm run dist:win`
creates an assisted NSIS installer and a portable executable in `release/`.
The Windows packaging command must run on Windows (or Linux with Wine).

GitHub Actions also builds both executables. Run the **Windows build** workflow
manually for test artifacts, or push a tag matching the `package.json` version,
such as `v1.0.0`, to attach them to a GitHub Release.

Friend/testing releases are unsigned, so Windows SmartScreen may identify them
as unrecognized apps. Future signed builds can provide `WINDOWS_CSC_LINK` and
`WINDOWS_CSC_KEY_PASSWORD` repository secrets.
