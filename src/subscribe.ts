import type {
  EcosystemEvent,
  EventFilter,
  EventHandler,
  EventSubscription,
} from "./types.js";

let subscriptionCounter = 0;

function generateSubscriptionId(): string {
  subscriptionCounter += 1;
  return `sub_${subscriptionCounter.toString(36).padStart(8, "0")}`;
}

function matchesFilter(event: EcosystemEvent, filter?: EventFilter): boolean {
  if (!filter) {
    return true;
  }

  if (filter.types && filter.types.length > 0) {
    if (!filter.types.includes(event.type)) {
      return false;
    }
  }

  if (filter.subjectIds && filter.subjectIds.length > 0) {
    if (!event.subject || !filter.subjectIds.includes(event.subject.id)) {
      return false;
    }
  }

  if (filter.severities && filter.severities.length > 0) {
    if (!filter.severities.includes(event.severity)) {
      return false;
    }
  }

  if (filter.sources && filter.sources.length > 0) {
    if (!filter.sources.includes(event.source)) {
      return false;
    }
  }

  if (filter.correlationId !== undefined) {
    if (event.correlationId !== filter.correlationId) {
      return false;
    }
  }

  if (filter.causationId !== undefined) {
    if (event.causationId !== filter.causationId) {
      return false;
    }
  }

  return true;
}

/**
 * Filters a list of events by optional criteria.
 */
export function filterEvents(
  events: readonly EcosystemEvent[],
  filter?: EventFilter,
): EcosystemEvent[] {
  return events.filter((event) => matchesFilter(event, filter));
}

/**
 * Registers a handler on an in-memory subscription registry.
 */
export function subscribeToEvents(
  subscriptions: Map<string, EventSubscription>,
  handler: EventHandler,
  filter?: EventFilter,
): EventSubscription {
  const subscription: EventSubscription = Object.freeze({
    id: generateSubscriptionId(),
    filter: filter ? Object.freeze({ ...filter }) : undefined,
    handler,
  });
  subscriptions.set(subscription.id, subscription);
  return subscription;
}

/**
 * Removes a subscription from the registry.
 */
export function unsubscribeFromEvents(
  subscriptions: Map<string, EventSubscription>,
  subscriptionId: string,
): boolean {
  return subscriptions.delete(subscriptionId);
}

/**
 * Delivers an event to all matching subscriptions.
 */
export function deliverToSubscribers(
  subscriptions: Map<string, EventSubscription>,
  event: EcosystemEvent,
): { deliveredCount: number; errors: string[] } {
  let deliveredCount = 0;
  const errors: string[] = [];

  for (const subscription of subscriptions.values()) {
    if (!matchesFilter(event, subscription.filter)) {
      continue;
    }

    try {
      subscription.handler(event);
      deliveredCount += 1;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown subscriber error";
      errors.push(`subscription ${subscription.id}: ${message}`);
    }
  }

  return { deliveredCount, errors };
}

export { matchesFilter };
