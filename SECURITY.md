# Security

IntentBridge takes untrusted text, audio, images and PDFs from anyone and passes some of it to a language model. These are the controls, where they live, and how they are tested.

## Input

| Control                                                                                                                                                      | Where                                                               | Tested in                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ------------------------------------ |
| Request schema (zod): text ≤ 8,000 chars, ≤ 3 attachments, MIME allow-list (JPEG, PNG, WebP, five audio types, PDF), base64 size cap, bounded context values | `src/shared/schemas/intake.ts`, `src/shared/config/input-limits.ts` | `tests/server/app.test.ts`           |
| Body limit 6 MiB → 413 before parsing                                                                                                                        | `src/server/middleware/body-limit.ts`                               | `app.test.ts`                        |
| Malformed JSON or schema violation → 400 naming the field, never 500                                                                                         | `src/server/middleware/validate.ts`                                 | `app.test.ts`, `e2e/landing.spec.ts` |
| Same-origin check on state-changing requests: `Sec-Fetch-Site: cross-site` or a foreign or unparseable `Origin` → 403                                        | `src/server/middleware/same-origin.ts`                              | `app.test.ts`, e2e                   |
| Rate limit: 20 bridge requests per minute per client, keyed on the last `X-Forwarded-For` hop (the one Cloud Run’s front end appends)                        | `src/server/middleware/rate-limit.ts`                               | `app.test.ts`                        |

## Model safety

- **Prompt injection.** User text is fenced in `<user_input>` with `<` and `>` replaced, so it cannot close the fence, and the system prompt states that fenced content is data (`services/ai/prompt.ts`, `prompt.test.ts`).
- **Output is validated twice.** Gemini answers through a JSON schema generated from zod; the answer is parsed with the same zod schema, and a schema mismatch counts as a failed model.
- **Evidence check.** Any extracted fact whose quote is not in the user’s input is dropped, so the model cannot invent a symptom or a medicine (`features/intake/evidence.ts`).
- **The model never chooses a phone number, a step or a severity.** Numbers come from a reviewed directory; steps and severity from the deterministic engine. Rewording is rejected if it changes steps, adds digits or lowers severity (`features/bridge/wording.ts`).

## Browser

- **Content Security Policy:** `default-src 'self'`, no inline script or style, no `eval` (zod runs in `jitless` mode), `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'none'`. Fonts are self-hosted and Vite never inlines assets as `data:` URIs. The e2e suite fails on any CSP violation (`e2e/helpers.ts`).
- HSTS (2 years), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options`, and a Permissions-Policy that allows only microphone, camera and geolocation on this origin (`config/security-policy.ts`).
- External links use `rel="noopener noreferrer"`. The WhatsApp and Maps links only open a page; nothing is sent automatically.

## Errors and logs

- One `AppError` type carries a status and a user-safe message; anything else becomes a generic 500 and the detail stays in the logs (`lib/errors.ts`, `middleware/error-handler.ts`, tested to not leak).
- Logs are structured JSON. They never contain user text, only protocol ids, timings and error reasons.

## Secrets and data

- Keys come from the environment only, validated at start (`config/env.ts`). On Cloud Run they come from Secret Manager. `.env` is git-ignored and `.env.example` holds no values.
- Location is rounded to about 1 km in the browser and used only for the weather lookup.
- Nothing the user writes, says or photographs is stored. Firestore holds one anonymous counter per protocol per day.

## Supply chain

- `npm audit --omit=dev` reports 0 known vulnerabilities, and CI fails on any.
- CodeQL (`security-and-quality`) runs on every push and weekly.
- The container runs as the non-root `node` user with production dependencies only, installed with `--ignore-scripts`.
