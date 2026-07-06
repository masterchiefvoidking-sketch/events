import type { CreateEventInput, EcosystemEvent } from "./types.js";
import { validateEvent } from "./validate.js";

let eventCounter = 0;

function generateEventId(): string {
  eventCounter += 1;
  return `evt_${eventCounter.toString(36).padStart(8, "0")}`;
}

function freezeRecord<T extends Record<string, unknown>>(record: T): Readonly<T> {
  return Object.freeze({ ...record });
}

function freezeEvent(event: EcosystemEvent): EcosystemEvent {
  const frozen: EcosystemEvent = Object.freeze({
    ...event,
    actor: event.actor ? Object.freeze({ ...event.actor }) : undefined,
    subject: event.subject ? Object.freeze({ ...event.subject }) : undefined,
    payload: freezeRecord({ ...event.payload }),
    metadata: freezeRecord({ ...event.metadata }),
  });
  return frozen;
}

/**
 * Creates an immutable ecosystem event describing something that happened.
 */
export function createEvent(input: CreateEventInput): EcosystemEvent {
  const event: EcosystemEvent = {
    id: input.id ?? generateEventId(),
    type: input.type,
    source: input.source,
    actor: input.actor,
    subject: input.subject,
    timestamp: input.timestamp ?? new Date().toISOString(),
    payload: input.payload ?? {},
    severity: input.severity ?? "info",
    correlationId: input.correlationId,
    causationId: input.causationId,
    metadata: input.metadata ?? {},
  };

  const validation = validateEvent(event);
  if (!validation.valid) {
    throw new Error(
      `Invalid event: ${validation.errors.join("; ")}`,
    );
  }

  return freezeEvent(event);
}

/**
 * Returns true when two events share the same correlation identifier.
 */
export function eventsAreCorrelated(
  a: EcosystemEvent,
  b: EcosystemEvent,
): boolean {
  return (
    a.correlationId !== undefined &&
    b.correlationId !== undefined &&
    a.correlationId === b.correlationId
  );
}

/**
 * Returns true when an event was directly caused by another event.
 */
export function eventWasCausedBy(
  event: EcosystemEvent,
  cause: EcosystemEvent,
): boolean {
  return event.causationId === cause.id;
}
