# Causation and Correlation

## Why link events?

Distributed and multi-step flows produce many events. Correlation and causation IDs let you reconstruct what happened without tight coupling.

## Correlation ID

Links events that belong to the **same logical flow**, even if they are not directly caused by each other.

Example: a user signup flow might emit:

```
identity.user.created       correlationId: "signup_abc"
storage.bucket.provisioned  correlationId: "signup_abc"
search.index.initialized    correlationId: "signup_abc"
```

Use `findEventsByCorrelation("signup_abc")` to see the full flow.

## Causation ID

Links an event to its **direct parent** — the specific event that immediately caused it.

Example:

```
workbench.task.started    id: "evt_100"
workbench.task.completed  causationId: "evt_100"
```

Use `findEventsByCausation("evt_100")` to find direct effects.

## Guidelines

| Use | When |
|---|---|
| `correlationId` | Same business transaction, workflow, or user action |
| `causationId` | One event directly triggered another |

- A child event may share both the parent's `correlationId` and set `causationId` to the parent's `id`
- Correlation IDs should be generated at the start of a flow and passed through
- Causation IDs should reference a specific prior event's `id`

## Helpers

```typescript
import { eventsAreCorrelated, eventWasCausedBy } from "@ecosystem/events";

eventsAreCorrelated(eventA, eventB);  // same correlationId?
eventWasCausedBy(child, parent);       // child.causationId === parent.id?
```

## What this does not provide

- No distributed tracing spans
- No automatic ID propagation across process boundaries
- No visualization or query UI

Those belong in observability or search layers built on top of events.
