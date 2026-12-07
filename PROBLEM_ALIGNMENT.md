# Problem statement alignment

> Build a Gemini-powered App that solves for societal benefit by acting as a universal bridge between human intent and complex systems. … takes unstructured, messy, real-world inputs (voice, traffic, weather, news, photos or a messy stack of medical history) and instantly converts them into structured, verified, and life-saving actions.

## Who it serves

A bystander at a highway crash, a daughter whose father suddenly can’t lift his arm, a grandmother forwarding “put toothpaste on the burn”. None of them has training; all of them have a phone. India’s emergency system (112, 108, hospitals) is the “complex system”, and the first ten minutes decide outcomes.

## Phrase by phrase

| Phrase                                                    | How it is met                                                                                                                       | Code                                                                                                         |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Gemini-powered                                            | Gemini reads text, voice, photos and PDFs into a schema; optional guarded rewording into Hindi or Bengali                           | `services/ai/gemini-model.ts`, `features/intake/providers/gemini-extractor.ts`, `features/bridge/wording.ts` |
| societal benefit                                          | Free first-aid guidance for laypeople in three Indian languages; no account, no stored data                                         | whole app                                                                                                    |
| universal bridge between human intent and complex systems | One input; out come cited protocol steps, verified emergency numbers, a time window, an SBAR handoff for the hospital, a map search | `features/bridge/service.ts`                                                                                 |
| unstructured, messy, real-world inputs                    | Hinglish, Bengali, typos, forwarded text, voice, photos, PDFs; four real one-tap examples                                           | `shared/config/examples.ts`, `intake/lexicon.ts`                                                             |
| voice                                                     | MediaRecorder notes up to 30 s, sent as audio to Gemini                                                                             | `client/hooks/useRecorder.ts`                                                                                |
| traffic                                                   | Road setting and the road-accident protocol put scene safety first                                                                  | `triage/context-rules.ts`, `strategies/road-accident.ts`                                                     |
| weather                                                   | Open-Meteo feels-like temperature and rain → heat or rain warnings                                                                  | `features/signals/`                                                                                          |
| news                                                      | Forwarded claims checked against a myth table and the Google Fact Check Tools API                                                   | `signals/myths.ts`, `signals/providers/fact-check-api.ts`                                                    |
| photos                                                    | Browser-downscaled photos, read by Gemini with quoted evidence                                                                      | `client/lib/media.ts`                                                                                        |
| a messy stack of medical history                          | Medicines, allergies and conditions extracted with quotes; drug classes change the plan and the doctor’s warnings                   | `triage/drug-classes.ts`, `handoff/warnings.ts`                                                              |
| structured                                                | One zod schema for the response, shared by server and client                                                                        | `shared/schemas/plan.ts`                                                                                     |
| verified                                                  | Evidence quotes, deterministic engine, cited sources, reviewed numbers, guarded AI wording, the `sources` field                     | see the README safety table                                                                                  |
| life-saving actions                                       | Ordered steps, one-tap calls, live countdown, CPR beat, handoff card                                                                | `client/components/bridge/`                                                                                  |
| instantly                                                 | Fast model first, cached answers, parallel checks; the rules answer even if the model is down                                       | `EFFICIENCY.md`                                                                                              |

## Context changes the plan

| Same message, different context                                                | Result                                                                                                       |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Chest pain, **at home** vs **far from a hospital**                             | Far away: “call 108 now and arrange a vehicle” becomes step one                                              |
| Diabetic with a burn vs diabetic with **stroke signs**                         | Burn: sugar step offered. Stroke: nothing by mouth, plus a handoff warning that low sugar can mimic a stroke |
| Chest pain vs chest pain with an **aspirin allergy** or **on a blood thinner** | The aspirin step is removed                                                                                  |
| Burn **on a road**                                                             | Hazard lights and keeping people off the carriageway come first                                              |
| **I am the patient**                                                           | Share live location with family and unlock the door for responders                                           |
| **Started 40 minutes ago** (stroke)                                            | 230 minutes left of the 4.5-hour window, counting down                                                       |
| Language **हिन्दी**                                                             | Steps, labels and headline in Hindi; the doctor’s card stays in English                                      |
