<p align="center"><img src="docs/logo.png" width="96" alt=""></p>
<h1 align="center">Devly</h1>
<p align="center">A code editor that also teaches you to code.</p>

![Home](docs/home.png)

Devly is a free code editor for Windows, for any language. It opens on a home page that shows you around, holds 86 short lessons and 7 guided projects, runs your file with one key, tests it, and comes in 321 themes.

It is **built on Code - OSS**, the open source code (MIT licence, by Microsoft) that Visual Studio Code is made from. We did not write that editor: we chose it because it is the best base there is, then made it ours. Devly is not affiliated with Microsoft and uses neither its name, its logo nor its extension store.

**[Download Devly](https://box2-panel.runemodpro.workers.dev/dl/devly)** · [Support BOX² Studio](https://buymeacoffee.com/box2studio)

## Why use it

- **You can start with nothing.** Python, JavaScript, TypeScript, Lua and SQL run without installing anything. For about twenty other languages, Devly tells you what is missing and prepares the install command.
- **You can learn inside it.** DevDumies: 86 lessons and 7 step-by-step projects (Snake, a cookie clicker, your own website...) in JavaScript, Python, Lua, HTML & CSS, SQL and TypeScript. You write real code, Devly checks it and says what is wrong. It works offline.
- **You can test your program.** The Tester gives it an input, compares what it prints with what you expected, and shows the difference.
- **You can go straight to a project.** Nine starters that work as they are, with ideas for what to do next.
- **Nobody pushes an AI or an account on you.** AI features are off, and there is no Microsoft telemetry.

![Themes](docs/themes.png)

## How to use it

1. Run `Devly-Setup.exe`. It installs everything for your account, without administrator rights, and puts Devly on the desktop and in the Start menu. The home page does the rest: click the numbered cards.
2. `Ctrl+F9` runs the open file. In a lesson, it checks your answer.
3. `Ctrl+Shift+P` finds any command: type "theme", "tester", "project"…
4. Extensions are in the bar on the left.

## Good to know

- Extensions come from [Open VSX](https://open-vsx.org), the open store of the Eclipse Foundation. Most of the well-known ones are there. Those reserved for Microsoft products (Live Share, Remote, Pylance, C# Dev Kit…) are not, because their licence forbids it.
- The program is not signed yet, so Windows may say "Unknown publisher" the first time.
- Devly tells you about new versions. Run the new installer over the old one: your settings and projects stay.

## How it is written

This repository holds only what makes Devly different. A script applies it to a copy of Code - OSS.

| File | What it is |
| --- | --- |
| `product.devly.json` | name, Windows identifiers, data folder, Open VSX |
| `branding/` | icons |
| `scripts/brand.mjs` | applies everything to Code - OSS, and stops if something in it has changed |
| `scripts/themes.mjs` | makes the 320 themes: 64 worlds, 5 moods each, with the contrast measured |
| `extensions/box2-studio/i18n/` | Devly's own pages in 52 languages, one text per line, in the order of `en.txt`. Corrections by native speakers are welcome |
| `scripts/packs.py` | builds the menu language packs from [vscode-loc](https://github.com/microsoft/vscode-loc) (MIT) |
| `extensions/box2-studio/` | home page, tutorial (12 chapters), lessons, tester, projects, theme gallery |
| `extensions/box2-themes/`, `theme-box2/` | the themes |
| `installer/devly.nsi` | the installer, made with [NSIS](https://nsis.sourceforge.io) |
| `.github/workflows/build.yml` | builds Devly for Windows |

The home page, lessons and tester are plain JavaScript, with no framework. The languages that need no install run on [Pyodide](https://pyodide.org) (Python), [Wasmoon](https://github.com/ceifa/wasmoon) (Lua) and [sql.js](https://sql.js.org) (SQLite). Their licences are in `extensions/box2-studio/licenses`.

BOX² Studio designed and directed Devly. What was added to Code - OSS was written with the help of Claude, an AI by Anthropic.

## Build it

On GitHub: **Actions**, "Build Devly (Windows)", **Run workflow**, with the Code - OSS version (`1.151.1`). This workflow has not been run yet: the published build was made by hand with the same scripts.

By hand, with the Node version Code - OSS asks for:

```
git clone --depth 1 --branch 1.151.1 https://github.com/microsoft/vscode
node scripts/brand.mjs vscode
cd vscode
```

then follow the Code - OSS build guide with the task `vscode-win32-x64-min`.

`node extensions/box2-studio/test/lessons.mjs` checks the lessons: every solution must pass, and every starting point must fail.

## Privacy

Your files and your progress stay on your PC. Once a day Devly asks the studio's server whether a newer version exists, and sends two things: `devly` and its version number. The server adds one to a counter by day, version and country, and keeps no IP address and no identifier. The setting `devly.updates.check` turns this off. Opening the extensions tab contacts Open VSX.

## Licence

[MIT](LICENSE) for what is in this repository. Code - OSS is MIT too, © Microsoft Corporation: its licence and the third-party notices ship with the program.

**The BOX² Studio team:** Babouche (founder, lead developer) · killian.maro (co-lead developer) · slimecarlate (CMO) · SirMacFrog (designer) · lilayo (administrator)

Made by Babouche, [BOX² Studio](https://buymeacoffee.com/box2studio).
