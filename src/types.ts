/**
 * Core type definitions for the ecosystem events infrastructure.
 */

export type EventId = string;

export type EventType = string;

export type EventSeverity =
  | "info"
  | "warning"
  | "error"
  | "critical"
  | "fatal";

export const EVENT_SEVERITIES: readonly EventSeverity[] = [
  "info",
  "warning",
  "error",
  "critical",
  "fatal",
] as const;

export interface EventActor {
  readonly id: string;
  readonly type?: string;
  readonly name?: string;
}

export interface EventSubject {
  readonly id: string;
  readonly type?: string;
  readonly name?: string;
}

/**
 * Describes something that happened in the ecosystem.
 * Events are immutable records of past occurrences — never commands.
 */
export interface EcosystemEvent {
  readonly id: EventId;
  readonly type: EventType;
  readonly source: string;
  readonly actor?: EventActor;
  readonly subject?: EventSubject;
  readonly timestamp: string;
  readonly payload: Readonly<Record<string, unknown>>;
  readonly severity: EventSeverity;
  readonly correlationId?: EventId;
  readonly causationId?: EventId;
  readonly metadata: Readonly<Record<string, unknown>>;
}

/**
 * Wraps an event with publication metadata.
 */
export interface EventEnvelope {
  readonly event: EcosystemEvent;
  readonly publishedAt: string;
}

export type EventHandler = (event: EcosystemEvent) => void;

export interface EventFilter {
  readonly types?: readonly EventType[];
  readonly subjectIds?: readonly string[];
  readonly severities?: readonly EventSeverity[];
  readonly sources?: readonly string[];
  readonly correlationId?: EventId;
  readonly causationId?: EventId;
}

export interface EventSubscription {
  readonly id: string;
  readonly filter?: EventFilter;
  readonly handler: EventHandler;
}

export interface EventLog {
  readonly events: readonly EcosystemEvent[];
}

export interface EventPublishResult {
  readonly success: boolean;
  readonly event: EcosystemEvent;
  readonly deliveredCount: number;
  readonly errors: readonly string[];
}

export interface EventBus {
  readonly publish: (event: EcosystemEvent) => EventPublishResult;
  readonly subscribe: (
    handler: EventHandler,
    filter?: EventFilter,
  ) => EventSubscription;
  readonly unsubscribe: (subscriptionId: string) => boolean;
}

export interface MutableEventLog {
  readonly append: (event: EcosystemEvent) => EcosystemEvent;
  readonly list: (filter?: EventFilter) => readonly EcosystemEvent[];
  readonly findByCorrelation: (correlationId: EventId) => readonly EcosystemEvent[];
  readonly findBySubject: (subjectId: string) => readonly EcosystemEvent[];
  readonly findByCausation: (causationId: EventId) => readonly EcosystemEvent[];
}

export interface CreateEventInput {
  readonly id?: EventId;
  readonly type: EventType;
  readonly source: string;
  readonly actor?: EventActor;
  readonly subject?: EventSubject;
  readonly timestamp?: string;
  readonly payload?: Record<string, unknown>;
  readonly severity?: EventSeverity;
  readonly correlationId?: EventId;
  readonly causationId?: EventId;
  readonly metadata?: Record<string, unknown>;
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}
