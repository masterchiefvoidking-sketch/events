# Subscriptions

## Purpose

Subscriptions let consumers react to events without coupling to producers. Filters narrow delivery to relevant events.

## Creating subscriptions

```typescript
import { createEventBus } from "@ecosystem/events";

const bus = createEventBus();

const sub = bus.subscribe(
  (event) => {
    // handle event
  },
  {
    types: ["storage.object.updated"],
    subjectIds: ["doc_42"],
    severities: ["error", "critical"],
    sources: ["storage"],
    correlationId: "corr_flow_1",
    causationId: "evt_parent",
  },
);
```

## Filters

All filter fields are optional. When multiple fields are set, an event must match **all** of them (AND logic). Within array fields, any match suffices (OR logic).

| Field | Matches |
|---|---|
| `types` | Event type is in the list |
| `subjectIds` | Event subject ID is in the list |
| `severities` | Event severity is in the list |
| `sources` | Event source is in the list |
| `correlationId` | Exact correlation ID match |
| `causationId` | Exact causation ID match |

## Unsubscribing

```typescript
bus.unsubscribe(sub.id); // returns true if removed, false if not found
```

Subscriptions are removed immediately. Events published after unsubscribe will not be delivered.

## Filtering without a bus

Use `filterEvents()` on any array of events:

```typescript
import { filterEvents } from "@ecosystem/events";

const errors = filterEvents(allEvents, { severities: ["error"] });
```

## Handler contract

- Handlers must be synchronous
- Handlers should not mutate the event
- Handlers should be fast — heavy work belongs in downstream systems
- Throwing from a handler is caught and reported; it does not stop other handlers
