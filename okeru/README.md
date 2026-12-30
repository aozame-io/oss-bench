# Benchmarks of okeru

[日本語](README.ja.md)

These scripts compare the packages of [okeru](https://github.com/aozame-io/okeru) with other tools for the same job. Anyone can take the same measurements again.

| Package          | Compared with                         | Command            | Results                            |
| ---------------- | ------------------------------------- | ------------------ | ---------------------------------- |
| `@okeru/mobile`  | Capacitor (on Android)                | `mise run mobile`  | [results/mobile](results/mobile)   |
| `@okeru/pwa`     | vite-plugin-pwa, Serwist              | `mise run pwa`     | [results/pwa](results/pwa)         |
| `@okeru/webview` | Tauri (with three settings), Electron | `mise run webview` | [results/webview](results/webview) |

The tables and the messages of the scripts are in Japanese.

## Running them

Install [mise](https://mise.jdx.dev) and run this in this folder. mise brings the pinned versions of Bun and Rust.

```sh
mise install
mise run webview          # 2 to 5 hours in all
mise run pwa              # about 20 minutes
mise run mobile
mise run webview --quick  # everything once, to see that it works
```

The results go to `results/`: every measured value as `.json`, and a table as `.md`. Those of `--quick` go to `webview/out/` and the like instead.

`mise run webview` also needs:

- **Linux** (Ubuntu 24.04): `libwebkit2gtk-4.1-dev librsvg2-dev libayatana-appindicator3-dev`. Without a screen, use `xvfb-run -a mise run webview`
- **Windows**: the C++ build tools of Visual Studio, and [NSIS](https://nsis.sourceforge.io)
- **macOS**: the command line tools of Xcode. Reading the memory takes `sudo`

Before `mise run pwa`, install the browser with `bunx --bun playwright-core install chromium`. `mise run mobile` needs Java 21 or later, the Android SDK, and a running emulator or a connected phone.

On GitHub, start them by hand from [Actions](https://github.com/aozame-io/oss-bench/actions). Their names begin with “okeru:”. A push does not start it.

## What makes the numbers repeatable

- **Pinned versions**: Bun and Rust come from [mise.toml](mise.toml), and the tools with all their dependencies from lockfiles. With another version of Bun, the script does not start.
- **Taking turns**: no tool is measured several times in a row. They go round one by one, and a different one starts each round.
- **The first one does not count**: for starting and for building again, the first try, without the caches of the system, is thrown away.
- **Everything runs twice**: where the two medians are further apart than the spread within one run (the interquartile range) or 1%, whichever is larger, the table says そろわない (did not repeat) and shows both medians instead of one number. Which side is smaller is still stated when every run of one is clear of every run of the other. A difference from okeru counts only where the middle halves do not overlap in either run.
- **The conditions are kept**: the results hold the computer, the system, its web view, the versions of the tools and every measured value.

The web view comes with the system and changes with it, so it cannot be pinned. To compare the results of two days, this shows what differs in the conditions, whether the numbers agree, and whether okeru is still on the same side of each tool:

```sh
mise run compare before.json after.json
```

Seconds and milliseconds differ from computer to computer. Compare the tools within one result.

## What is compared for `@okeru/webview`

Each tool makes a desktop app from the same folder of pages. There are two folders: an almost empty one, and one of 8.8 MB that imitates the parts of a usual app.

- The size of the file to hand out, and the size once installed
- The time of the first build, and of building again after one changed line. Both run up to the finished installer, without the downloads
- The time from starting until the page is painted, and the memory
- Reading and writing files, those of the pages and those of the computer

The settings of the tools:

- **Tauri, smallest**: [the official settings for a small app](https://v2.tauri.app/concept/size/)
- **Tauri with the defaults of Cargo**: the app is larger, and building again takes less time
- **Tauri with official plugins**: 15 official plugins and the tray, which come close to what okeru has built in. They are not the same features
- **Electron**: the defaults of electron-builder

To compare with an earlier version of okeru, name it in `webview/apps/okeru-before` and run `mise run webview --tools okeru,okeru-before`.

All of them make apps only for the kind of processor they run on. While you work on the pages, all three show a change without a new build. The time to build again is that of the files to hand out.

## What is compared for `@okeru/pwa`

The same Vite app, with 60 parts loaded later and 12 photos, becomes a PWA the way the guide of each library says. All of them keep every file of the app on the first visit.

- The size of the service worker, and the code added to the page
- The time to build
- The time until the page shows on the first visit, on the next one, and without a network
- The time until the app works without a network, and how much is asked of the server for it
- After a new version with one changed part: the time until it is kept, and how much is sent

The server runs on the same computer and waits 20 milliseconds before each answer. It speaks HTTP/1.1, so only six files travel at a time. okeru also makes the icons and the manifest, while Serwist only makes the service worker.

## What is compared for `@okeru/mobile`

The same folder of pages becomes a release app for Android, signed with the same key made for the test.

- The size of the APK
- The time of the first build, and of building again after one changed line
- The time from starting until the page is painted, and the memory, on an emulator

Both keep the settings they are made with. Only Capacitor gets one more, `loggingBehavior`, so that the times can be read from the log. iPhones and iPads are not compared yet.

## Changing them

The scripts are TypeScript for Bun. Run `mise run check` after a change. To take a newer version of a tool, change `package.json` or `Cargo.toml` in the `app` or `apps` folder together with its lockfile. If you find a setting that is unfair to one of the tools, please open a pull request.
