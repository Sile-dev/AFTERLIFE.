# AFTERLIFE — SILE DEV

A browser-playable, landscape-first 3D action/sandbox game set in the fictional city of Greyhaven. Built with Three.js and locally generated procedural geometry/materials.

## Publish on GitHub Pages
1. Create or open a GitHub repository.
2. Upload **the contents of this folder** (not the enclosing folder) to the repository root.
3. Commit to the `main` branch.
4. Open **Settings → Pages** and select **Deploy from a branch → main → /(root)**.
5. Wait for deployment, then open the Pages URL in a browser with internet access.

## Controls
- **Desktop:** WASD / arrow keys to move, Shift to sprint, Space to jump, E to interact, F to enter/leave a car, Q to melee attack, Esc to pause. Drag the mouse to rotate the camera.
- **Mobile:** rotate to landscape; use the left joystick to move, drag the right side of the game to look around, and use the action buttons.
- Three.js loads from jsDelivr, so an internet connection is required. It is single-player; multiplayer is not included.

## Included gameplay
- Greyhaven city with roads, buildings, shops, street props, skyline, lamps, trees and moving traffic.
- Third-person movement, sprinting, jumping, camera follow and touch controls.
- Enterable/drivable vehicles.
- Four rival crews: Eastside Kings, Red Serpents, Iron Saints and Garden Boys; up to 25 NPCs per crew.
- Chapter One mission chain, recruitment interactions, hostile encounters, cash, health, stamina, heat and local save progress.

## Visual upgrade
- More anatomically layered player/NPC silhouettes with head, hair, facial details, torso, separate limbs, hands and shoes.
- Animated arm/leg swing while moving.
- More elaborate sedan geometry: hood, trunk, roof, window panels, grille, lights, bumpers, mirrors, tyres and wheel hubs.
- Procedural weathered facade textures, window bays, architectural trim, shop awnings, AC units, water tanks, rooftop dishes, vents, balconies and fire-escape details.
- Procedural asphalt grain, lane markings, crosswalks, street furniture, planters, layered foliage and improved cinematic lighting.
- Procedural assets are created locally by Three.js/Canvas at runtime; no third-party model pack is required.

## Story
You return to Greyhaven after years away. Your older brother Malik vanished after a deal went wrong. Dre, an old contact, offers the first lead—but the Red Serpents are already watching. The four crews control different districts, and earning trust will decide who helps uncover what happened to Malik.

## Project files
- `index.html` — browser entry point and HUD.
- `style.css` — responsive landscape game interface.
- `src/game.js` — Three.js world, procedural assets, characters, vehicles, missions, controls and gameplay systems.
- `assets/afterlife-mark.svg` — original project icon.
- `manifest.webmanifest` — install metadata for supported browsers.

## Release status — read before presenting
This is an upgraded playable browser-game build, **not** a finished AAA game or a GTA San Andreas equivalent. The visuals are richer procedural/stylized 3D rather than professionally authored photorealistic assets. It still needs custom high-poly/glTF character and vehicle models, full skeletal animation, authored cutscenes, voice acting, mission depth, audio design, collision/navigation polish, and real-device performance testing. Test the published build on the target phone before describing it as production-ready.
