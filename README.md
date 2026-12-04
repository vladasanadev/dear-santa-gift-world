# Dear Santa

An interactive Christmas world made from folded paper, with 42 presents and a rather consistent wish for money. Tall parcels, round hatboxes, hexagons, wide boxes and stacks unfold along a snowy railway. Click any present to open its lid and read a tiny joke. There are no payments, product links, accounts or tracking.

Built with Three.js r187 and [xikhar/papercraft](https://github.com/xikhar/papercraft) 0.7.0. The original papercraft harness and libraries are included with their licenses. Art direction and implementation: GPT-6 Astra.

## Run

`npm run dev` serves `dist/` at http://localhost:8766. `npm run build` validates all authored JavaScript; the site is static and needs no dependencies or API keys. Vercel publishes `dist/` using `vercel.json`.

WebGL is required. The initial procedural paper textures take several seconds to build. All artwork and synthesized music are local.

## Play

Click a present to read its note. The gift icon opens a surprise; “another?” visits the next wish. The copy icon copies only the joke. Escape or the close button returns to the world. On desktop, wheel or +/− zooms; the other icons control playback, music, the tree, snow, replay, lighting, PNG save and full screen. Space pauses, M toggles music, R replays. Reduced-motion preference starts at the completed world.

The train journey lasts 42 seconds, with the full-world camera reveal from 22–40 seconds. The train keeps running afterward. The camera holds while a note is open and eases back afterward.

## Content

Edit `wishes` in `dist/gifts.js` to change the notes. There are no payment destinations. `?review=6`, `?review=18`, and `?review=40` give deterministic paused review views.
