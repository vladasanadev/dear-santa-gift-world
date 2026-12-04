# Dear Santa

A live Three.js Christmas world with 42 clickable presents, a moving train and folded paper scenery. Tall parcels, round hatboxes, hexagons, wide boxes and stacks hold short, slightly unreasonable wishes. Money requests are jokes, with no payment destinations.

Built with Three.js r187 and [xikhar/papercraft](https://github.com/xikhar/papercraft) 0.7.0. The original harness and libraries are included with their licenses. Art direction and implementation: GPT-6 Astra.

## Run

`npm run dev` serves `dist/` at http://localhost:8766. `npm run build` validates the authored JavaScript. Vercel publishes this static directory using `vercel.json`; no API keys or build dependencies are required.

WebGL is required. Procedural paper textures take several seconds to initialize. Artwork, fonts and synthesized audio are served locally.

## Explore

Drag to pan. Scroll, pinch, or use +/− to zoom. Right-drag or Shift-drag rotates the view. The circular arrow returns to the whole world. Keyboard arrows pan; +/− zoom and Home resets. The gift icon opens an unopened present.

Each present opens a physically extruded red card with beveled edges, gold cursive lettering, studio lighting and pointer tilt. Opening plays a paper rustle and celesta chime. The speaker toggles gift sounds; the music icon separately enables the original felt-piano soundtrack. Music starts off.

Card controls visit another wish, save a 1080 × 1350 PNG, or share it. Supported mobile browsers share the image through the native share sheet. Other browsers share or copy a direct `?wish=0`–`?wish=41` link. Escape or the close button returns to the world. The dialog includes an accessible text equivalent and native focus containment.

There is no video, playback timeline or automatic camera journey. The scenery unfolds immediately and the camera remains under the visitor's control. Reduced-motion preference shows the completed world without the running animation.

## Content and credits

Edit `wishes` in `dist/gifts.js` to change the one-line wishes. Explicit line breaks determine the card typesetting. Card rendering lives in `dist/wish-card.js`; free camera controls and sound live in their own modules.

Pinyon Script is distributed under the SIL Open Font License, included at `dist/fonts/OFL-PinyonScript.txt`.
