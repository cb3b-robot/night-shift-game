# Night Shift

A first-person browser horror game about the least glamorous job in the building. Clean every spill, then find the exit before the shift timer runs out.

## Play

Open `index.html` in a modern browser, or publish this repository with **GitHub Pages** (Settings → Pages → deploy from the `main` branch and `/ (root)`). No build step or dependencies are required.

## Controls

- **W / S** or up / down: walk forward and back
- **A / D**: strafe left and right
- **Left / right arrows**: turn
- **Shift**: run
- **C**: toggle mouse-look shift lock
- **E**: mop a nearby spill or leave through the exit
- **Esc**: pause / resume

## About

Night Shift is a compact, first-person browser game with a raycast office maze, warm yellow lighting, five spills, a three-minute shift, and a hidden exit that only appears after the cleanup is done. The game uses plain HTML, CSS, and canvas JavaScript.

## Customize

Edit the `spills` positions, maze partitions, or shift length near the top of `game-3d.js` to make new layouts and difficulty levels. The project has no external runtime dependencies.
