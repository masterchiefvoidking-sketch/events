# Future

Possible extensions for later generations. None of these are in scope for v0.1.

## contracts integration

Import event type definitions from the **contracts** repository for compile-time shape checking.

## storage integration

Append events to durable storage via a storage adapter interface.

## search integration

Emit index-friendly projections for the **search** repository.

## scheduler integration

Standard event types for scheduled triggers (`scheduler.timer.fired`).

## Async delivery

Optional async subscriber mode with backpressure controls.

## Event replay

Utilities to replay a log through subscribers for rebuilding projections.

## Schema versioning

Event envelope versioning for backward-compatible evolution.

## Cross-process transport

Pluggable transport adapters (not a built-in message broker).

## Metrics and observability

Publish counters for event volume, delivery latency, and subscriber errors.

## Recommended next repository

**contracts** — shared type definitions and event shape contracts that identity, storage, search, and other repos can import. Events provides the runtime infrastructure; contracts provides the agreed-upon vocabulary.
