# Testing

```bash
npm run test:coverage   # Vitest: unit, component and HTTP tests with coverage thresholds
npm run test:e2e        # Playwright: production build, desktop Chrome and Pixel 7, axe
```

## Numbers

- **114 Vitest tests in 25 files**: 85 server, 29 client.
- **Coverage**: 97.9% lines, 91.8% branches, 96.5% functions (126 tests). CI fails below 95 / 90 / 95.
- **15 Playwright runs** (8 tests across desktop and Pixel 7; the keyboard test runs on desktop only).

## What is covered

| Area              | Tests                                                                                                                                                                                                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Triage engine     | CPR on no breathing, fallback protocol, escalation, aspirin rules, inhaler only for asthma, danger-first ordering, one call step and the step cap, nothing-by-mouth against every sign, context rules, the time window, languages, contact resolution, scoring                                                                       |
| Protocol registry | priority order, every observation has a protocol, every step has a source and both languages, unique ids                                                                                                                                                                                                                             |
| Intake            | lexicon in four languages, evidence quotes, allergies never read as medicines, evidence filter, AI and rules merge, fallback on AI failure, prompt fencing                                                                                                                                                                           |
| AI adapters       | structured-output request shape, timeout floor, invalid JSON and schema mismatch move to the next model, busy retry, empty answer, cache hit and no caching of failures, fixtures valid for every on-screen example                                                                                                                  |
| Wording guard     | accepts faithful and escalating rewrites; rejects lower severity, reordering, dropped steps and new numbers                                                                                                                                                                                                                          |
| Handoff           | SBAR lines, warnings for risk combinations                                                                                                                                                                                                                                                                                           |
| Signals           | weather thresholds, myths in English and Hinglish, composite checker failure, weather cache, Open-Meteo and Fact Check API mapping                                                                                                                                                                                                   |
| HTTP              | 200 with headers, 400 for bad JSON and schema errors, 403 for cross-site, 413, 429 per client, 500 without leaking, 404 JSON, static assets with immutable caching                                                                                                                                                                   |
| Client            | labels complete in three languages, form rules, request building for every example, API client errors, media, handoff text, quote marking, the landing page, the language switch, routing, error summary focus, the full result flow, examples, busy state, the CPR beat, the countdown, voice recording, file attachments, location |
| e2e               | axe WCAG 2.2 AA on every page state, zero console errors and CSP violations, no horizontal overflow (including after scrolling the 3D hero), the WebGL scene going live and its still fallback under reduced motion, keyboard-only path, Hindi and Bengali, every example, security headers, cross-site and malformed requests       |

## How the tests stay honest

- The e2e suite runs the real production server with `AI_MODE=fixture`: recorded model answers for the four on-screen examples. A unit test checks that every fixture quote really appears in its example, so fixtures and examples cannot drift apart.
- Browser APIs jsdom lacks (MediaRecorder, AudioContext, geolocation, matchMedia) are replaced by small fakes in `tests/client/browser-fakes.ts`.
- Time-based behaviour (countdown, CPR beat, rate-limit window, cache expiry) is tested with fake timers or an injected clock.
