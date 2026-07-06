# Event Bus

## Purpose

The in-memory event bus enables publish/subscribe within a single process. Systems emit events without knowing who listens.

## Usage

```typescript
import { createEventBus, createEvent } from "@ecosystem/events";

const bus = createEventBus();

const subscription = bus.subscribe(
  (event) => console.log(event.type),
  { types: ["identity.user.created"] },
);

const event = createEvent({
  type: "identity.user.created",
  source: "identity",
  timestamp: new Date().toISOString(),
});

bus.publish(event);
bus.unsubscribe(subscription.id);
```

## Behavior

- **Synchronous delivery** — handlers run inline during `publish()`
- **Filtered subscriptions** — subscribers can filter by type, subject, severity, source, correlation, or causation
- **Error isolation** — a failing handler does not prevent other handlers from running; errors are collected in `EventPublishResult.errors`
- **Validation on publish** — invalid events are rejected before delivery

## What the bus is not

- Not durable — events are not stored unless you also append to a log
- Not networked — no cross-process or cross-machine delivery
- Not ordered globally — delivery order follows subscription registration order
- Not a message queue — no retry, ack, or dead-letter semantics

## Publish result

```typescript
interface EventPublishResult {
  success: boolean;       // false if validation or subscriber errors occurred
  event: EcosystemEvent;
  deliveredCount: number; // handlers that ran without error
  errors: string[];
}
```
