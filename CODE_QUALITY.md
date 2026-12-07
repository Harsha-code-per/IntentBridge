# Code quality

## Enforced by tooling (CI fails otherwise)

| Rule                | Setting                                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript          | `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`; three projects (client, server, e2e) |
| ESLint              | `strictTypeChecked` + `stylisticTypeChecked` + SonarJS + react-hooks + jsx-a11y (strict); `--max-warnings=0`                     |
| Size and complexity | cyclomatic ≤ 8, cognitive ≤ 15, depth ≤ 3, params ≤ 3, functions ≤ 30 lines (60 for React components), files ≤ 200 lines         |
| Types at boundaries | explicit return types on exported functions; read-only component props                                                           |
| Formatting          | Prettier; husky + lint-staged on commit                                                                                          |
| Logging             | `no-console` everywhere except the logger                                                                                        |

Only data tables (the protocol strategies and the label files) are exempt from length limits.

## Layout

Conventional layers on both sides: `config/`, `lib/`, `middleware/`, `services/`, `features/<domain>/`, `hooks/`, `components/`, `pages/`, `styles/`, with `src/shared/` holding the schemas both sides use. Tests mirror `src/`. One composition root (`src/server/main.ts`) is the only place that reads the environment or picks implementations.

## Patterns, and why

| Pattern              | Where                                                                                   | Why                                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Strategy registry    | `features/triage/strategies/` + `registry.ts`                                           | A protocol is one file of data plus a `matches` rule; adding one never touches the engine            |
| Ports and adapters   | `JsonModel`, `SituationExtractor`, `WeatherProvider`, `ClaimChecker`, `StatsRepository` | Every outside dependency has two or more implementations: live, local or fixture, and fakes in tests |
| Decorator            | `withCache` (AI), `withWeatherCache`, `composeCheckers`                                 | Caching and composition without changing the adapters                                                |
| Repository           | `stats/repositories/`                                                                   | Firestore in production, memory locally and in tests                                                 |
| Fallback chain       | model chain; AI → rules intake; guarded wording → engine wording                        | The app always answers, and says which layer did                                                     |
| Single schema source | `src/shared/schemas/`                                                                   | One zod schema validates the request, the model output, the response and the client parse            |

## Errors

One `AppError` (status, code, safe message) and one error handler. Expected failures (AI, weather, stats) are caught where they happen, logged with a reason, and replaced by a fallback.

## Naming and docs

Every file opens with a short header saying what it is for and how it fits. Names follow the domain: `buildPlan`, `factsFrom`, `keepEvidenced`, `passesGuards`, `rulesHeadline`. Numbers that mean something are named once in `config/`.
