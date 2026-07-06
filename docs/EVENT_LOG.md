# Event Log

## Purpose

The event log provides an in-memory, append-only record of events. It supports listing, filtering, and lookup by correlation or subject.

## Usage

```typescript
import { createEventLog, createEvent } from "@ecosystem/events";

const log = createEventLog();

const event = createEvent({
  type: "storage.object.updated",
  source: "storage",
  subject: { id: "doc_1", type: "document" },
  timestamp: new Date().toISOString(),
});

log.append(event);
log.list({ types: ["storage.object.updated"] });
log.findBySubject("doc_1");
log.findByCorrelation("corr_abc");
```

## Operations

| Function | Description |
|---|---|
| `createEventLog()` | Create a new empty log |
| `appendEvent()` | Add a validated event (throws on invalid) |
| `listEvents()` | Return all events, optionally filtered |
| `findEventsByCorrelation()` | Events sharing a correlation ID |
| `findEventsBySubject()` | Events affecting a subject ID |
| `findEventsByCausation()` | Events caused by a specific event ID |

## Append-only semantics

Events are never updated or deleted from the log. Corrections are modeled as new events (e.g. `storage.object.corrected`).

## Persistence

This in-memory log is a building block. The **storage** repository may provide durable persistence later. This package does not write to disk by default.

## Limitations

- No size limits or rotation
- No time-range queries (use `filterEvents` with custom logic)
- No snapshot or checkpoint support
