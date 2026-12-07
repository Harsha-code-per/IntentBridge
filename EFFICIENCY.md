# Efficiency

Measured on the production build (`npm run build`).

## Client

| Asset                                           | Size (gzip)   | When                                                |
| ----------------------------------------------- | ------------- | --------------------------------------------------- |
| Entry JS (React, landing, labels)               | 79 KB         | every page                                          |
| Bridge chunk (form, result, zod schemas)        | 31 KB         | only on `/app`, via `React.lazy`                    |
| CSS                                             | 6 KB          | every page                                          |
| Anek Latin (variable, width + weight)           | ~104 KB woff2 | first paint, `font-display: swap`                   |
| Anek Devanagari / Bangla (weight-only variable) | 258 / 156 KB  | only when those characters appear (`unicode-range`) |

- The landing page never downloads zod or the bridge code.
- Devanagari and Bangla use the weight-only variable font, about a third of the width-axis file.
- The 3D hero is native CSS: transforms, `perspective` and scroll-driven animations run on the compositor. There is no WebGL and no animation library. Pointer tilt writes two CSS variables at most once per animation frame.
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
