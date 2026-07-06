# events

Canonical event infrastructure for the personal digital ecosystem.

Events answer:

- **What happened?**
- **When did it happen?**
- **Who or what caused it?**
- **What object changed?**
- **What should other systems know without direct coupling?**

This package provides types, validation, an in-memory event bus, subscription helpers, and an append-only event log — nothing more.

## What events are

An **event** is an immutable record of something that already happened. Events describe the past. They let systems share facts without importing each other's code or sharing databases.

```typescript
import { createEvent, createEventBus, createEventLog } from "@ecosystem/events";

const event = createEvent({
  type: "identity.user.created",
  source: "identity",
  actor: { id: "user_ada", type: "user" },
  subject: { id: "user_ada", type: "user" },
  payload: { displayName: "Ada" },
  severity: "info",
});

const bus = createEventBus();
bus.subscribe((e) => console.log("saw:", e.type));
bus.publish(event);

const log = createEventLog();
log.append(event);
log.findBySubject("user_ada");
```

## What events are not

This repository is **infrastructure**, not an application:

| This repo is | This repo is not |
|---|---|
| Event types and validation | Workflow engine |
| In-memory event bus | Task runner |
| Subscription helpers | Scheduler |
| Event log helpers | Notification system |
| Deterministic tests | Message chat system |
| Documentation | AI reasoning |
| | Database |
| | App / workbench |

## Event vs command

| Event | Command |
|---|---|
| Describes what **already happened** | Requests what **should happen next** |
| Past tense (`user.created`) | Imperative (`command.send.email`) |
| Safe to ignore or replay | Must be handled or rejected |
| Multiple subscribers OK | Usually one handler |

`validateEvent()` rejects types that look like commands (`command.*`, `request.*`, etc.).

## Core model

Every `EcosystemEvent` includes:

- `id` — unique event identifier
- `type` — namespaced past-tense type (e.g. `storage.object.updated`)
- `source` — system that emitted the event
- `actor` — who or what caused it (optional)
- `subject` — what changed (optional but required when applicable)
- `timestamp` — ISO 8601 time the event occurred
- `payload` — event-specific data
- `severity` — `info` | `warning` | `error` | `critical` | `fatal`
- `correlationId` — links related events in a flow
- `causationId` — links to the direct parent event
- `metadata` — cross-cutting attributes

## API overview

| Function | Purpose |
|---|---|
| `createEvent()` | Build and validate an immutable event |
| `validateEvent()` | Check an event against ecosystem rules |
| `createEventBus()` | In-memory publish/subscribe bus |
| `publishEvent()` | Deliver an event to subscribers |
| `subscribeToEvents()` | Register a filtered handler |
| `unsubscribeFromEvents()` | Remove a subscription |
| `filterEvents()` | Filter events by type, subject, severity, etc. |
| `createEventLog()` | In-memory append-only log |
| `appendEvent()` | Add a validated event to a log |
| `listEvents()` | List log events with optional filter |
| `findEventsByCorrelation()` | Find events sharing a correlation ID |
| `findEventsBySubject()` | Find events for a subject ID |

See `docs/` for detailed design notes.

## Relationship to other repositories

| Repository | Relationship |
|---|---|
| **identity** | Identifies event sources, actors, and subjects |
| **contracts** | Defines shared event shape contracts |
| **storage** | May persist event logs durably |
| **search** | May index events for retrieval |
| **scheduler** | May emit scheduled events later |
| **notification** | May react to events later |
| **workbench** | May emit work-related events later |

Events do not depend on any of these repos. They are the shared vocabulary other systems can adopt.

## Scripts

```bash
npm install
npm test
npm run build
npm run typecheck
npm run lint
```

## Current limitations

- **In-memory only** — no persistence, networking, or cross-process delivery
- **Single process** — the event bus does not span machines or services
- **No ordering guarantees** beyond append order in the log
- **No schema registry** — event shapes are conventional, not enforced by contracts yet
- **No replay tooling** — consumers must build their own replay logic
- **No dead-letter queue** — subscriber errors are reported but not retried

## Documentation

- [Event Model](docs/EVENT_MODEL.md)
- [Event Bus](docs/EVENT_BUS.md)
- [Event Log](docs/EVENT_LOG.md)
- [Subscriptions](docs/SUBSCRIPTIONS.md)
- [Causation & Correlation](docs/CAUSATION_CORRELATION.md)
- [Non-Goals](docs/NON_GOALS.md)
- [Decisions](docs/DECISIONS.md)
- [Future](docs/FUTURE.md)

## License

MIT
