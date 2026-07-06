# Decisions

Architecture and implementation decisions for the events repository.

## D-001: TypeScript only, no runtime dependencies

**Decision:** Pure TypeScript with zero production dependencies.

**Rationale:** Infrastructure packages should be lightweight and embeddable anywhere in the ecosystem.

## D-002: In-memory bus and log

**Decision:** No file I/O, networking, or database in v0.1.

**Rationale:** Persistence belongs in **storage**. This package provides the model and in-process primitives.

## D-003: Synchronous delivery

**Decision:** Subscribers are called synchronously during publish.

**Rationale:** Simplicity and determinism. Async delivery adds complexity without clear v0.1 need.

## D-004: Immutable events via Object.freeze

**Decision:** Events are deeply frozen at creation.

**Rationale:** Events describe the past; mutation would violate the model and complicate replay.

## D-005: Command type rejection

**Decision:** Validation rejects types matching command-like prefixes.

**Rationale:** Enforces the event-vs-command distinction at the infrastructure layer.

## D-006: Severity defaults to info

**Decision:** `createEvent()` defaults severity to `info`.

**Rationale:** Most events are normal operations; explicit severity for anomalies.

## D-007: ISO 8601 timestamps as strings

**Decision:** Timestamps are ISO 8601 strings, not `Date` objects.

**Rationale:** Serializable by default; no timezone ambiguity in storage or transport.

## D-008: Deterministic ID generation for tests

**Decision:** Auto-generated IDs use an internal counter (`evt_00000001` style).

**Rationale:** Predictable IDs in tests without mocking `crypto`. Callers can pass explicit `id` when needed.

## D-009: Subscriber error isolation

**Decision:** One failing handler does not block others.

**Rationale:** Loose coupling means subscribers must not affect each other.

## D-010: Vitest for testing

**Decision:** Vitest as the test runner.

**Rationale:** Fast, native ESM support, minimal configuration.
