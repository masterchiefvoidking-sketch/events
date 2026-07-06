# Baseline Result — events (Generation 2)

Generated: 2026-07-06

## What was built

A complete TypeScript event infrastructure package for the personal digital ecosystem.

### Source (`src/`)

| File | Purpose |
|---|---|
| `types.ts` | Core type definitions (`EventId`, `EcosystemEvent`, `EventBus`, etc.) |
| `event.ts` | `createEvent()`, immutability freezing, correlation/causation helpers |
| `validate.ts` | `validateEvent()` with required-field and command-type rejection |
| `bus.ts` | `createEventBus()`, `publishEvent()` |
| `subscribe.ts` | `subscribeToEvents()`, `unsubscribeFromEvents()`, `filterEvents()` |
| `log.ts` | `createEventLog()`, `appendEvent()`, `listEvents()`, lookup helpers |
| `index.ts` | Public API exports |

### Tests (`tests/`)

29 tests across 5 files covering:

- Event creation, required fields, severity validation, immutability
- Publish/subscribe, unsubscribe, filtering by type/subject/severity
- Event log append/list, correlation/subject/causation lookup
- Invalid event rejection, command-type rejection, subscriber error isolation

### Documentation (`docs/`)

- `EVENT_MODEL.md` — core types and rules
- `EVENT_BUS.md` — in-memory publish/subscribe
- `EVENT_LOG.md` — append-only log operations
- `SUBSCRIPTIONS.md` — filters and handler contract
- `CAUSATION_CORRELATION.md` — linking related events
- `NON_GOALS.md` — explicit boundaries
- `DECISIONS.md` — architecture decisions
- `FUTURE.md` — planned extensions

### Tooling

- TypeScript 5.7 (strict mode, ESM)
- Vitest 2.1
- ESLint 9 with typescript-eslint
- Scripts: `test`, `build`, `typecheck`, `lint`

## Exact command results

### `npm install`

```
added 150 packages, and audited 151 packages in 9s
exit code: 0
```

### `npm test`

```
 Test Files  5 passed (5)
      Tests  29 passed (29)
   Duration  898ms
exit code: 0
```

### `npm run build`

```
> tsc
exit code: 0
```

### `npm run typecheck`

```
> tsc --noEmit
exit code: 0
```

### `npm run lint`

```
> eslint src tests
exit code: 0
```

(Initial run failed due to unused import in `tests/bus.test.ts`; fixed before final pass.)

### `npm audit`

```
5 vulnerabilities (3 moderate, 1 high, 1 critical)
exit code: 1
```

All vulnerabilities are **transitive dev dependencies** via vitest → vite → esbuild. They affect the test/dev toolchain only, not production runtime (zero production dependencies). Fix requires upgrading to vitest 4.x (semver major). Deliberately not applied in v0.1 to avoid breaking changes.

Affected packages: `esbuild`, `vite`, `@vitest/mocker`, `vitest`, `vite-node`.

## Known limitations

- In-memory only — no persistence, networking, or cross-process delivery
- Synchronous subscriber delivery — no async/queue semantics
- No schema registry — event shapes are conventional, not enforced by contracts
- No replay utilities — consumers build their own
- No file-based event log — disk persistence deferred to **storage**
- Auto-generated event IDs use an internal counter (override with explicit `id` for determinism)
- `npm audit` reports dev-dependency vulnerabilities (see above)

## What was deliberately not built

- Workflow engine, task runner, scheduler
- Notification system, message chat
- AI reasoning, database, UI, workbench
- Network transport or external message broker
- Command execution or business logic evaluation
- Durable file/event-log persistence
- Authentication, authorization, schema registry

## Next recommended repository

**contracts** — shared type definitions and event shape contracts that identity, storage, search, scheduler, notification, and workbench can import. Events provides the runtime infrastructure; contracts provides the agreed-upon vocabulary.
