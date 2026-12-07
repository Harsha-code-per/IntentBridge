# Efficiency

Measured on the production build (`npm run build`).

## Client

| Asset                                                 | Size (gzip)  | When                                                            |
| ----------------------------------------------------- | ------------ | --------------------------------------------------------------- |
| Entry JS (React, landing, labels, Lenis)              | 86 KB        | every page                                                      |
| 3D lifeline (three.js scene)                          | 136 KB       | landing only, after the page is idle; never with reduced motion |
| Bridge chunk (form, result, zod schemas)              | 31 KB        | only on `/app`, via `React.lazy`                                |
| CSS                                                   | 6 KB         | every page                                                      |
| Archivo Latin (variable, width + weight)              | 90 KB woff2  | first paint, `font-display: swap`                               |
| Noto Sans Devanagari / Bengali (weight-only variable) | 120 / 108 KB | only when those characters appear (`unicode-range`)             |

- The landing page never downloads zod or the bridge code, and the 3D scene never blocks first paint: a static SVG drawing of the same line is in the HTML, and the scene fades in over it once loaded.
- The scene renders on demand: a frame is drawn only while the line or the tilt is still easing towards a new target, then the loop stops. The tube geometry is rebuilt only when the shape actually changes.
- Device pixel ratio is capped at 2 for the WebGL canvas.
- Hero scroll progress is read once per animation frame and written to one CSS variable. The sections after the hero move with native CSS scroll-driven animations (`animation-timeline: view()`), so they need no JavaScript at all.
- Photos are downscaled in the browser (long edge ≤ 1280 px, JPEG 0.82) before upload. A multi-megabyte phone photo becomes a few hundred kilobytes.
- Hashed assets are served with `Cache-Control: public, max-age=31536000, immutable`; responses are compressed.

## Server

- **AI cache.** Model answers are cached by a SHA-256 fingerprint of the task (LRU, 200 entries, 30 min), so a repeated example costs nothing (`services/ai/cached-model.ts`).
- **Model chain.** The fastest model (`gemini-3.5-flash-lite`) is tried first; one retry on a busy signal, then the next model. A 10 s SDK timeout per call bounds the wait.
- **Parallel work.** Weather, claim checks and rewording run together with `Promise.all` once the plan exists. The plan itself is pure, synchronous code with no I/O.
- **Weather cache.** By location rounded to about 1 km, for 10 minutes (`signals/providers/cached-weather.ts`).
- **Fetch timeouts.** Every outside call has `AbortSignal.timeout(4 s)` and fails soft.
- **Fire-and-forget stats.** Counting a request never delays the answer.
- **Cloud Run.** One small container, min 0 instances (no idle cost), max 1 for the demo.
