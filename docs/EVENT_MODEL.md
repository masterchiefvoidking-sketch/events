# Event Model

## Purpose

The event model defines the canonical shape of facts in the personal digital ecosystem. Every system that emits or consumes events should use these types.

## Core types

### EventId

A unique string identifier for a single event instance. Generated automatically by `createEvent()` unless explicitly provided.

### EventType

A namespaced string describing what happened, in past tense:

- `identity.user.created`
- `storage.object.updated`
- `search.index.rebuilt`

Types must not be imperative commands.

### EventSeverity

How significant the event is:

| Value | Meaning |
|---|---|
| `info` | Normal operational fact (default) |
| `warning` | Unexpected but non-fatal |
| `error` | Operation failed |
| `critical` | Serious failure requiring attention |
| `fatal` | Unrecoverable failure |

### EventActor

Who or what caused the event:

```typescript
{ id: "user_ada", type: "user", name: "Ada Lovelace" }
```

Actor IDs should come from the **identity** repository.

### EventSubject

What entity the event is about:

```typescript
{ id: "doc_42", type: "document", name: "Notes" }
```

Subject is required when the event describes a change to a specific object.

### EcosystemEvent

The full event record. Immutable after creation.

### EventEnvelope

Wraps an event with `publishedAt` metadata when crossing bus boundaries.

## Required fields

Every event must have:

- `id`
- `type`
- `source`
- `timestamp`
- `severity`
- `payload` (may be empty)
- `metadata` (may be empty)

`subject` is required when the event describes a change to a specific object.

## Immutability

Events are frozen with `Object.freeze()` at creation. Mutating an event after creation violates the model. Systems that need derived state should create new events.

## Past tense rule

Events describe history. Type names should use past-tense verbs:

- ✅ `workbench.task.completed`
- ❌ `workbench.complete.task`

## Command rejection

Types matching `command.*`, `cmd.*`, `request.*`, or `action.*` are rejected by validation.
