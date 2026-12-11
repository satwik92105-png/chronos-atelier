# Chronos Atelier

Level 2 **Spatial Cinema** showcase for **Chronos Atelier Geneva — Calibre CA-09 Flying Tourbillon**, engineered from first principles with Three.js, Lenis, GSAP, pure CSS `position: sticky` runways, and a zero-lag precision cursor.

[**View the live project**](https://satwik92105-png.github.io/chronos-atelier/) · [**View the source**](https://github.com/satwik92105-png/chronos-atelier)

![Chronos Atelier Calibre CA-09 preview](assets/preview.png)

## What it does

- **Persistent 3D Interactive Camera-Spline Stage ([spatial-stage.js](file:///C:/Users/HP/.gemini/antigravity/scratch/chronos-atelier/src/motion/spatial-stage.js)):** Renders a procedural brushed Grade-5 titanium & sapphire flying tourbillon timepiece lit with `RoomEnvironment` PMREM studio reflections, key/rim lights, and 160 floating glint particles. Scrolling splines the camera across 5 keyframes (hero → macro tourbillon → exploded side profile → top-down → finale) while dragging anywhere rotates the assembly.
- **Zero-Roughness Sticky Runways ([spatial-choreography.js](file:///C:/Users/HP/.gemini/antigravity/scratch/chronos-atelier/src/motion/spatial-choreography.js)):** Replaces JS `pin: true` with 5 overlapping CSS `position: sticky` runways (`zero` `.pin-spacer` nodes), cached `offsetTop`/`offsetHeight` metrics (zero per-frame `getBoundingClientRect`), and continuous `THREE.Color.lerp` background/rim interpolation.
- **Editorial HUD & Depth-Sandwiched Typography ([index.html](file:///C:/Users/HP/.gemini/antigravity/scratch/chronos-atelier/index.html), [main.css](file:///C:/Users/HP/.gemini/antigravity/scratch/chronos-atelier/src/styles/main.css)):** Four-corner Swiss telemetry HUD featuring a rolling slot-machine chapter counter (`01 / 05` → `05 / 05`), hairline scroll-depth progress (`00% → 100%`), a **`Motion: ON / OFF`** toggle, and monumental backdrop typography (`z-index: 1`) layered behind the alpha WebGL watch (`z-index: 4`) and foreground copy (`z-index: 10`).
- **Refined Precision Cursor ([level2-cursor.js](file:///C:/Users/HP/.gemini/antigravity/scratch/chronos-atelier/src/motion/level2-cursor.js)):** Zero-lag inner dot, `0.14`-damped outer SVG scroll-progress ring, active-scroll-only micro-chevron (`↓` / `↑`), minimal `EXPLORE` / `DRAG` / `VIEW` glass pills, magnetic locks, and a `--mx`/`--my` spotlight glow.

## How it is made

Lenis (`lenis`) is driven directly from `gsap.ticker` with `lagSmoothing(0)` in [src/motion/motion-core.js](file:///C:/Users/HP/.gemini/antigravity/scratch/chronos-atelier/src/motion/motion-core.js). Three.js (`three`) is code-split via dynamic `import('./spatial-stage.js')` and Vite `manualChunks` (`three-vendor`) so initial paint stays lightweight and DPR is capped at `Math.min(window.devicePixelRatio, 1.5)`.

Vite builds the site with `base: './'` into `docs/` for GitHub Pages deployment.

## Run locally

Requires Node.js 20+ and npm:

```bash
npm install
npm run dev
```

Or build and preview `docs/`:

```bash
npm run build
npm run preview
```

Then visit `http://127.0.0.1:4173/`.

### Runtime dependencies & network notes

- **Bundled dependencies:** `three`, `gsap`, and `lenis`, built into `docs/assets/`.
- **External network dependency:** Loads `Cormorant Garamond` and `Inter` from Google Fonts with `Georgia` and system sans-serif fallbacks.

## Project structure

```text
chronos-atelier/
├── assets/
│   ├── preview.png
│   └── proof-*.png
├── docs/                  # Vite production output (GitHub Pages source)
├── src/
│   ├── main.js
│   ├── motion/
│   │   ├── level2-cursor.js
│   │   ├── motion-core.js
│   │   ├── spatial-choreography.js
│   │   └── spatial-stage.js
│   └── styles/
│       └── main.css
├── index.html
├── package.json
└── vite.config.js
```

## Design and attribution

Original fictional Swiss watch atelier showcase built with [Three.js](https://threejs.org/), [GSAP](https://gsap.com/), [Lenis](https://lenis.darkroom.engineering/), and [Vite](https://vite.dev/). No license file is included; published for public viewing without explicit reuse terms.
