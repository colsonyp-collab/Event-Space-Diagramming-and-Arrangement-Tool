# Event Space Diagramming and Arrangement Tool

Plan an event room in 3D and see what it looks like before lugging around the heavy furniture.

![Banquet layout in 3D](web/screenshot-3d.png)

## Status

This repo holds two things:

1. **The PICO app** (`app/`), at an early stage. It uses the PICO Spatial SDK (Kotlin, Android) to show a 4 x 3 m room floor in front of you, with one table you can pinch and drag. The table stays inside the room and lines up with a 10 cm grid. It has **not been run in the PICO emulator or on a headset yet**.
2. **The web prototype** (`web/`), which works now and has the full planner. You type in the room's size by hand. Its features are moving to the PICO app step by step.

Neither one scans a real room yet. That is the goal (see Roadmap).

## What the web prototype does

- Set the room's width, length, height and door position, in metres or feet
- Add 15 kinds of items: tables, chairs, stage, screen, buffet, play mat, balloon arch and more
- Drag, turn, duplicate, recolour and delete items, one at a time or several together, with undo and redo
- Three views: 3D, floor plan, and a guest's eye view from the door
- Four starting setups sized to the room and guest count: Banquet, Workshop, Talk, Kids event
- Warnings for overlaps, a blocked door, and gaps under 90 cm between tables
- Seat count compared with expected guests
- Setup list of the furniture needed
- Save layouts in the browser, or copy a layout code to another device

The spacing warnings are a planning aid. Check fire and access rules with the venue.

![Floor plan with spacing warnings](web/screenshot-plan.png)

![Kids event layout](web/screenshot-kids-event.png)

## Try the web prototype

Download `web/index.html` and open it in a browser. It needs an internet connection the first time, to load the 3D library.

Shortcuts for the selected item: arrow keys move it, `R` turns it, `D` duplicates it, `Delete` removes it. Shift-click selects several items, and Ctrl+A selects them all.

To run its tests, install [Node.js](https://nodejs.org/), then run `npm ci`, `npx playwright install chromium` and `npm test`.

See [CHANGELOG.md](CHANGELOG.md) for what changed in each update.

## Build the PICO app

GitHub Actions runs the unit tests and builds a debug APK on every push. To get the APK, open the **Actions** tab, choose the latest successful "Build PICO app" run and download it from **Artifacts**.

To build it yourself, open the repo in Android Studio (2025.1 or newer, JDK 17), or run `gradle testDebugUnitTest assembleDebug` with Gradle 8.13.

To run it, start the PICO Emulator for PICO OS 6 and install the APK with `adb install -r app-debug.apk`. The things to check first are that the floor appears in front of you and that dragging the table follows your hand.

| File | What it does |
|---|---|
| `EventRoomStage.kt` | Builds the 3D room and table, and handles dragging |
| `FloorPlan.kt` | Keeps items inside the room and on the grid |
| `FloorPlanTest.kt` | Tests for those rules |

## Roadmap

- [x] Web prototype of the layout planner
- [x] Write a first PICO version with one movable table
- [ ] Run it in the PICO emulator and fix what's wrong
- [ ] Test the planner on a real event, and fix what gets in the way
- [ ] Bring the rest of the furniture and the spacing checks to PICO
- [ ] Use PICO's plane detection and spatial mesh to get the room's shape instead of typing it in

## Built with

- PICO app: Kotlin and the PICO Spatial SDK 6.3.4. The way drags are converted to metres follows the approach in [PicoSpatialTutorial](https://github.com/lazygunner/PicoSpatialTutorial) by DarkString (MIT License).
- Web prototype: HTML, CSS, JavaScript and [Three.js](https://threejs.org/) (r128).

The code was written with Claude, an AI assistant, from my idea and direction.
