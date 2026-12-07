# Decisions

Short records of the choices that shaped IntentBridge, newest last.

## 1. The model reads; a deterministic engine decides

**Context.** First-aid advice that changes with the phrasing of a request, or that a model can talk itself into, is unsafe.
**Decision.** Gemini only extracts facts (with quotes) and, optionally, rewords. Severity, steps, numbers and windows come from a rules engine over a strategy registry.
**Consequence.** Plans are reproducible and testable; the AI improves understanding and language, not the medicine.

## 2. Evidence quotes for every extracted fact

**Context.** Models can hallucinate symptoms or medicines.
**Decision.** The intake schema requires a quote for each item; items whose quote is not in the input are dropped.
**Consequence.** The card can show the user exactly which of their words were read.

## 3. Rewording is escalate-only

**Decision.** A rewrite must keep the same step ids in the same order, add no digits, and keep or raise severity; otherwise the engine’s wording is used.
**Consequence.** Hindi and Bengali output is natural, without the model changing a dose, a number or the urgency.

## 4. Rules intake always runs, and is merged

**Decision.** A multilingual lexicon runs alongside Gemini; signs are unioned, the model’s wording is preferred.
**Consequence.** A missed sign in either layer is still caught, and the app works with no key or when quota runs out.

## 5. A reviewed contacts directory

**Decision.** Protocols name contact ids; numbers live in one file.
**Consequence.** A model cannot put a wrong number on a one-tap call button.

## 6. One container: Hono serves the API and the client

**Context.** One Cloud Run service is the simplest deploy and keeps the API same-origin.
**Decision.** Hono with the built-in secure headers, body limit and compression; Vite builds the client into `dist/client`.
**Consequence.** No CORS surface; a strict CSP with no third-party origins.

## 7. One real 3D object, loaded last

**Context.** The landing should feel like an Awwwards-level experience without hurting load time, CSP or accessibility.
**Decision.** The hero is one physical object: a glossy tube (three.js) that is tangled with the messy inputs of an emergency and pulls straight into a heartbeat as you scroll. Nothing covers it; the sample plan follows in its own section, and the bridge page repeats the same white-and-red split so the two pages read as one product. The shape is pure maths in `lib/lifeline-path.ts`, shared by the WebGL scene, the static SVG poster and the unit tests. The scene is a separate chunk imported after the page is idle, only when motion is allowed and WebGL 2 exists; otherwise the poster stays. Lenis smooths scrolling and is off under reduced motion.
**Consequence.** First paint does not wait for WebGL, the scene costs nothing for people who ask for less motion, and the story still reads without it (the headline, sample plan and “How it decides” are real text).

## 8. Code-split the bridge page

**Decision.** `React.lazy` loads the bridge page and zod only on `/app`; zod is configured `jitless` inside that chunk.
**Consequence.** The landing never downloads the bridge code or zod; its entry script is 86 KB gzip.

## 9. Audio goes to Gemini as audio

**Decision.** No browser speech recognition; MediaRecorder output is sent as an attachment.
**Consequence.** Hindi, Bengali and code-mixed speech work the same as English, on any browser with a microphone.
