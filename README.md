# Event Space Diagramming and Arrangement Tool

Plan an event room in 3D and see what it looks like before lugging around the heavy furniture.

![Banquet layout in 3D](screenshot-3d.png)

## Status

Early web prototype. You type in the room's size by hand. It does **not** scan a room yet, and it does not run on a PICO headset or the PICO emulator yet. Both are the goal (see Roadmap).

## What works now

- Set the room's width, length, height and door position, in metres or feet
- Add 15 kinds of items: tables, chairs, stage, screen, buffet, play mat, balloon arch and more
- Drag, turn, duplicate, recolour and delete items, with undo and redo
- Three views: 3D, floor plan, and a guest's eye view from the door
- Four starting setups sized to the room and guest count: Banquet, Workshop, Talk, Kids event
- Warnings for overlaps, a blocked door, and gaps under 90 cm between tables
- Seat count compared with expected guests
- Setup list of the furniture needed
- Save layouts in the browser, or copy a layout code to another device

The spacing warnings are a planning aid. Check fire and access rules with the venue.

![Floor plan with spacing warnings](screenshot-plan.png)

![Kids event layout](screenshot-kids-event.png)

## Try it

Download `index.html` and open it in a browser. It needs an internet connection the first time, to load the 3D library.

Shortcuts for the selected item: arrow keys move it, `R` turns it, `D` duplicates it, `Delete` removes it.

## Roadmap

- [x] Web prototype of the layout planner
- [ ] Test it by planning a real event, and fix what gets in the way
- [ ] Place and move one table in the PICO emulator
- [ ] Bring the furniture and spacing checks to PICO
- [ ] Use PICO's plane detection and spatial mesh to get the room's shape instead of typing it in

## Built with

HTML, CSS, JavaScript and [Three.js](https://threejs.org/) (r128). The prototype's code was written with Claude, an AI assistant, from my idea and direction.
