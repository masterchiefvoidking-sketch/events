import type {
  EcosystemEvent,
  EventFilter,
  EventId,
  EventLog,
  MutableEventLog,
} from "./types.js";
import { filterEvents } from "./subscribe.js";
import { validateEvent } from "./validate.js";

/**
 * Creates an in-memory append-only event log.
 */
export function createEventLog(): MutableEventLog {
  const events: EcosystemEvent[] = [];

  return {
    append: (event: EcosystemEvent) => appendEvent(events, event),
    list: (filter?: EventFilter) => listEvents(events, filter),
    findByCorrelation: (correlationId: EventId) =>
      findEventsByCorrelation(events, correlationId),
    findBySubject: (subjectId: string) =>
      findEventsBySubject(events, subjectId),
    findByCausation: (causationId: EventId) =>
      findEventsByCausation(events, causationId),
  };
}

/**
 * Returns a read-only snapshot of the log.
 */
export function snapshotEventLog(events: readonly EcosystemEvent[]): EventLog {
  return Object.freeze({
    events: Object.freeze([...events]),
  });
}

/**
 * Appends a validated event to the log.
 */
export function appendEvent(
  events: EcosystemEvent[],
  event: EcosystemEvent,
): EcosystemEvent {
  const validation = validateEvent(event);
  if (!validation.valid) {
    throw new Error(
      `Cannot append invalid event: ${validation.errors.join("; ")}`,
    );
  }

  events.push(event);
  return event;
}

/**
 * Lists events, optionally filtered.
 */
export function listEvents(
  events: readonly EcosystemEvent[],
  filter?: EventFilter,
): readonly EcosystemEvent[] {
  return filterEvents([...events], filter);
}

/**
 * Finds all events sharing a correlation identifier.
 */
export function findEventsByCorrelation(
  events: readonly EcosystemEvent[],
  correlationId: EventId,
): readonly EcosystemEvent[] {
  return events.filter((event) => event.correlationId === correlationId);
}

/**
 * Finds all events affecting a given subject.
 */
export function findEventsBySubject(
  events: readonly EcosystemEvent[],
  subjectId: string,
): readonly EcosystemEvent[] {
  return events.filter((event) => event.subject?.id === subjectId);
}

/**
 * Finds all events directly caused by a given event.
 */
export function findEventsByCausation(
  events: readonly EcosystemEvent[],
  causationId: EventId,
): readonly EcosystemEvent[] {
  return events.filter((event) => event.causationId === causationId);
}
