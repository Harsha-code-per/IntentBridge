# IntentBridge

**Untangle the worst minute of someone’s day.**
Messy voice, photo or text in. A verified first-aid plan out, in seconds, in English, हिन्दी or বাংলা.

[![CI](https://github.com/Harsha-code-per/IntentBridge/actions/workflows/ci.yml/badge.svg)](https://github.com/Harsha-code-per/IntentBridge/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Harsha-code-per/IntentBridge/actions/workflows/codeql.yml/badge.svg)](https://github.com/Harsha-code-per/IntentBridge/actions/workflows/codeql.yml)
![Coverage](https://img.shields.io/badge/coverage-97.9%25-brightgreen)
![WCAG 2.2 AA](https://img.shields.io/badge/axe-WCAG%202.2%20AA%20clean-brightgreen)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**Live app:** https://intentbridge-877236033964.asia-south1.run.app

![IntentBridge landing page: the headline beside a red panel where a glossy 3D line, tangled with a voice note, Hindi and Bengali messages and a blood-pressure reading, pulls straight into a heartbeat as you scroll](docs/images/landing.jpg)

A panicked bystander or family member sends whatever they have: a voice note in Hindi, a photo of a prescription, a forwarded WhatsApp “cure”, or one messy sentence. IntentBridge turns it into a **verified action card**:

- ordered first-aid steps, each with its reason and the guideline it comes from;
- the right numbers to call, from a reviewed directory, as one-tap calls;
- the time that matters (stroke 4.5 h, burns 20 min), counting down live;
- a CPR beat to push along to when someone is not breathing;
- checks on what was forwarded or what the weather is doing;
- an SBAR handoff card for the receiving doctor, to copy, share or print.

![A stroke plan: the input on the left; on the right, a card marked Critical with one-tap calls to 108 and 112, a live 3:49:59 countdown of the 4.5-hour treatment window, and ordered steps](docs/images/plan.jpg)

> IntentBridge gives first-aid guidance. It is not a doctor. In danger, call 112.

### Try it in 30 seconds

1. Open the [live app](https://intentbridge-877236033964.asia-south1.run.app/app).
2. Tap an example, such as **Papa can’t lift his arm** (stroke, with blood-thinner risks) or **বাবা অজ্ঞান** (Bengali, not breathing, so the CPR beat starts).
3. Change **Who is helping** or **Where** and run it again: the plan changes with the context.
4. Open **What we understood** to see every fact quoted from your own words, and **For the doctor** for the handoff card.

**Stack:** TypeScript (strict), React 19, Vite, Hono, zod 4, three.js, Gemini, Cloud Run, Firestore.

## Chosen vertical

**Societal benefit: emergency first response in India.** India has one of the highest road-death tolls in the world, and most emergencies start with a bystander or a relative who has no training, a phone, and a few minutes. What they have is messy: half a sentence, a voice note, a photo of a pill strip, a forwarded remedy. The brief asks for a bridge from exactly that kind of input to “structured, verified, and life-saving actions”, so we built that bridge for the moment it matters most.

## Approach and logic

The design rule is simple: **the model reads, the rules decide, the model words, and every layer says what it did.**

1. **Gemini reads** (intake). Text, voice notes (audio sent as-is, so Hindi and Bengali work without a speech API), photos and PDFs go to Gemini, which fills a zod `Situation` schema through structured output. Every observation, medicine and allergy must quote the user’s own words as `evidence`. Any item whose quote is not in the input is dropped (`features/intake/evidence.ts`). A rules extractor (English, Hindi, Hinglish, Bengali lexicon) always runs too, and the two are merged, so a sign is never lost because the model missed it. If the model fails, the rules answer alone.
2. **A deterministic engine decides** (triage). Sixteen protocols live in a **strategy registry** (`features/triage/strategies/`). Each one declares when it matches, its severity, its steps with sources (Indian Red Cross, AHA, American Stroke Association, WHO, NDMA), its contacts and its time window. The engine builds the plan, applies context rules, removes unsafe steps, and scores urgency. The same input always gives the same plan.
3. **Gemini words** (optional). The plan can be rewritten in plain language in the user’s language, but a guard rejects any rewrite that reorders or drops steps, adds a number, or lowers the severity (`features/bridge/wording.ts`). The model may raise severity, never lower it.
4. **Context changes the answer.** Who is helping (bystander, family, the patient), where (home, road, outdoors, far from a hospital), when it started and the language all change the plan. For example, “far from a hospital” puts the call first, and “nothing by mouth” signs block the sugar step for a diabetic.
5. **Live checks.** Forwarded claims are checked against a local myth table and, with a key, the Google Fact Check Tools API. With the user’s consent, weather (Open-Meteo) adds heat or rain warnings.
6. **Honesty.** The response carries `sources: { intake, wording }`, and the card shows “Read by Gemini, checked by the rules engine” or that the rules answered alone.

### Safety invariants (each one is tested)

| Invariant                                                                 | Where                              | Test                                        |
| ------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------- |
| Phone numbers come only from the reviewed directory, never from the model | `features/triage/contacts.ts`      | `registry.test.ts`, `engine.test.ts`        |
| Nothing by mouth for unresponsive, choking, stroke, seizure or poisoning  | `features/triage/context-rules.ts` | `engine.test.ts`                            |
| No aspirin with an aspirin allergy or a blood thinner                     | `strategies/chest-pain.ts`         | `engine.test.ts`                            |
| Danger first: scene safety leads road accidents and electric shock        | registry priority                  | `engine.test.ts`                            |
| AI wording cannot drop or reorder steps, add numbers or lower severity    | `features/bridge/wording.ts`       | `wording.test.ts`                           |
| Every extracted fact quotes the user                                      | `features/intake/evidence.ts`      | `evidence.test.ts`, `fixture-model.test.ts` |
| An allergy is never read as a medicine                                    | `providers/keyword-extractor.ts`   | `keyword-extractor.test.ts`                 |

## How it works

```
voice / photo / PDF / text ──► POST /api/bridge (same-origin, rate-limited, 6 MiB, zod-validated)
                                 │
          ┌──────────────────────┴───────────────────────┐
          ▼                                              ▼
  Gemini intake (structured,                     Rules intake (lexicon,
  fenced untrusted input)                        en / hi / Hinglish / bn)
          └──────── merge + evidence check ──────────────┘
                                 ▼
                     facts (signs + risks from meds, age, allergies)
                                 ▼
              triage engine: strategy registry → plan, severity, window, CPR
                                 ▼
          ┌──────────────── in parallel ─────────────────┐
          ▼                                              ▼
  signals: myth table + Fact Check API,          guarded Gemini rewording
  Open-Meteo weather (cached)                    (escalate-only, same steps)
          └──────────────────────┬───────────────────────┘
                                 ▼
          action card + SBAR handoff + evidence + sources
```

### The brief, mapped to features

| The brief says                                              | IntentBridge does                                                                                                                                           |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| “Gemini-powered”                                            | Gemini reads text, audio, images and PDFs with structured output; optional guarded rewording into Hindi or Bengali                                          |
| “universal bridge between human intent and complex systems” | One input box. Out come protocol steps, the emergency-number system, the hospital handoff (SBAR), maps and fact-check services                              |
| “unstructured, messy, real-world inputs”                    | Voice notes, photos, PDFs, Hinglish, Bengali, typos, forwarded messages; four one-tap real examples                                                         |
| “voice”                                                     | MediaRecorder voice notes (≤ 30 s) sent straight to Gemini                                                                                                  |
| “weather”                                                   | Open-Meteo feels-like temperature and rain; extreme heat or heavy rain adds a warning                                                                       |
| “news”                                                      | Forwarded claims checked against a myth table and the Google Fact Check Tools API                                                                           |
| “traffic”                                                   | Road setting puts scene safety and the highway steps first; road-accident protocol leads                                                                    |
| “photos”                                                    | Photos downscaled in the browser (≤ 1280 px) and read by Gemini, with evidence quotes                                                                       |
| “a messy stack of medical history”                          | Medicines, allergies and conditions extracted with quotes; drug classes (blood thinners, diabetes, heart, asthma) change the plan and the doctor’s warnings |
| “structured”                                                | Every response is one zod-validated schema, shared by server and client                                                                                     |
| “verified”                                                  | Evidence quotes, a deterministic engine, cited sources, a reviewed number directory, guarded AI wording                                                     |
| “life-saving actions”                                       | Ordered steps, one-tap calls, live countdown, CPR metronome, handoff card                                                                                   |

### Features

1. **Intake**: text, voice, photo, PDF; English, Hindi, Hinglish, Bengali.
2. **Triage and action plan**: 16 protocols, context rules, severity and urgency score, cited steps.
3. **Handoff card**: SBAR for the doctor with medicines, allergies and warnings (e.g. blood thinner plus head injury → urgent CT).
4. **Live checks**: myth and fact-check verdicts, weather warnings, nearest-hospital map link.
5. **Time and CPR**: the engine’s time window as a live countdown; a 110 bpm CPR beat with a 30-push counter.
6. **Impact counter**: anonymous “situations bridged today”, one count per protocol per day. No user text is stored.

## Google services

| Service                          | Use                                                                                                                                                                                               |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Gemini API** (`@google/genai`) | Multimodal intake with structured JSON output; guarded rewording. Model chain `gemini-3.5-flash-lite → gemini-3.1-flash-lite → gemini-3.5-flash`, minimal thinking, cached by content fingerprint |
| **Google Fact Check Tools API**  | Verdicts on forwarded health claims                                                                                                                                                               |
| **Cloud Run**                    | The single container (min 0 instances)                                                                                                                                                            |
| **Firestore**                    | Anonymous daily counts (repository pattern, memory fallback)                                                                                                                                      |
| **Cloud Logging**                | Structured JSON logs with Cloud Logging severities                                                                                                                                                |
| **Google Maps**                  | Nearest-hospital search link (no key, no tracking)                                                                                                                                                |

## Design

The interface follows one idea: **a tangled line pulled straight**. On the landing page a glossy 3D tube (three.js) is knotted up with the messy inputs of a real emergency: a voice note, a Hindi line, a Bengali line, a forwarded remedy, a blood-pressure reading. As you scroll it pulls taut into a single heartbeat, and the next section shows the calm plan that comes back.

- **Palette:** white, near-black ink, one signal red for the emergency and a deep navy for time. Every text pair clears WCAG AA; red text uses a deeper red (6.6:1 on white).
- **Type:** Archivo’s width axis carries the hierarchy (wide headings, normal reading, narrow clocks), with Noto Sans Devanagari and Bengali loaded only when those scripts appear.
- **Motion with a fallback:** the WebGL scene loads after the page is idle and only with motion allowed; a static SVG of the same line is there first and stays for reduced motion or no WebGL. The sections after the hero move with native CSS scroll timelines, using transforms and clipping only, so text never loses contrast.
- **The bridge page** is two white cards: the question on the left and the answer on the right. The examples stay in view while you fill in the form.

## Architecture

```
src/
  shared/          one source of truth for both sides
    config/        input limits, examples
    schemas/       zod schemas: request, context, situation, plan
  server/
    config/        env (validated), limits, HTTP statuses, CSP, models, triage and signal constants
    lib/           AppError, logger, LRU cache, hashing, fetch with timeout
    middleware/    security headers, same-origin, body limit, rate limit, validation, errors
    services/ai/   JsonModel port: Gemini adapter, fixture model, caching decorator
    features/
      intake/      SituationExtractor port: Gemini and rules providers, evidence check, merge
      triage/      strategy registry (strategies/), engine, facts, context rules, contacts, sources
      handoff/     SBAR builder and warning rules
      signals/     WeatherProvider and ClaimChecker ports: Open-Meteo, myth table, Fact Check API,
                   composite and caching decorators
      bridge/      the pipeline, headline, guarded wording, route
      stats/       StatsRepository port: Firestore and memory
      health/      health route
    app.ts         HTTP app (routes, middleware, static client)
    main.ts        the only composition root: reads env, picks implementations
  client/
    config/        labels (en, hi, bn), UI timings, landing scene content
    hooks/         language, routing, bridge request, form, recorder, countdown, CPR beat, lifeline, smooth scroll
    lib/           API client, media, handoff text, quote marking, lifeline shape and its WebGL scene
    components/    layout, landing (lifeline stage, sample plan), bridge (form, result card and its parts)
    pages/         landing, bridge (lazy-loaded)
    styles/        tokens, base, landing, bridge, result
tests/             mirrors src: server, client
e2e/               Playwright + axe, desktop and Pixel 7
```

Named patterns: **strategy registry** (protocols), **ports and adapters** (AI model, extractors, weather, claim checkers, stats), **decorator** (AI cache, weather cache, composite checker), **repository** (stats), **composition root** (`main.ts`), **fallback chain** (model chain, AI → rules).

## Evaluation map

| Criterion         | Where to look                                                        | Measured                                                                                                             |
| ----------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Code quality      | [CODE_QUALITY.md](CODE_QUALITY.md), layout above, `eslint.config.js` | strict TS, 0 lint warnings, complexity ≤ 8, functions ≤ 30 lines (60 for components)                                 |
| Security          | [SECURITY.md](SECURITY.md)                                           | strict CSP (no inline, no eval), same-origin checks, rate limit, body limit, fenced prompts, 0 known vulnerabilities |
| Efficiency        | [EFFICIENCY.md](EFFICIENCY.md)                                       | landing JS 86 KB gzip, 3D scene after idle, bridge 31 KB on demand; AI cached                                        |
| Testing           | [TESTING.md](TESTING.md)                                             | 126 unit/component/HTTP tests, 97.9% line coverage; 15 e2e runs with axe                                             |
| Accessibility     | [ACCESSIBILITY.md](ACCESSIBILITY.md)                                 | axe WCAG 2.2 AA clean in e2e on desktop and phone; Lighthouse 100; keyboard path tested; reduced motion              |
| Problem alignment | [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md), the brief table above  | every phrase of the brief mapped to a working feature                                                                |

Decisions and trade-offs: [docs/DECISIONS.md](docs/DECISIONS.md).

## Engineering principles

- **The model reads; rules decide.** Medical safety never rests on a model’s output.
- **One schema, both sides.** zod schemas in `src/shared` validate the request, the model’s output and the response.
- **Every dependency on the outside world is a port with at least two implementations**, so each can be swapped, faked in tests, or fall back.
- **Fail soft, say so.** AI down → rules. Weather down → no weather. Stats down → the plan still returns. The card says which layer answered.
- **Small units.** Complexity ≤ 8, max 3 parameters, files ≤ 200 lines, enforced by lint.
- **No secrets in code.** Keys come from the environment (Secret Manager on Cloud Run).

## Run it

```bash
npm ci
cp .env.example .env          # add GEMINI_API_KEY, or leave it empty for rules only
npm run build && npm start    # http://localhost:8080

npm run dev:server & npm run dev   # development (Vite on :5173, API on :8080)
npm run verify                     # format, lint, types, coverage, build
npm run test:e2e                   # Playwright + axe (uses AI_MODE=fixture)
```

Deploy: `gcloud run deploy intentbridge --source . --region asia-south1 --max-instances 1 --set-secrets GEMINI_API_KEY=gemini-api-key:latest`.

## Assumptions

- Users are in India: numbers are 112, 108, 101, 1078 and the AIIMS poison line; guidance follows Indian Red Cross and NDMA where they exist.
- The app is a first-aid guide for laypeople, not a diagnostic tool, and always tells people to call for help first.
- Location is optional, rounded to about 1 km in the browser, and used only for weather.
- Nothing the user writes, says or photographs is stored; only a count of which protocol was used.
- Bengali steps come from Gemini’s guarded rewording. Without the model, Bengali users get the English steps, and the interface stays in Bengali.
- The free Gemini tier is enough for a demo; the cache and the model chain absorb rate limits.

## License

MIT
