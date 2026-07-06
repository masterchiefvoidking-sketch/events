import type {
  EcosystemEvent,
  EventBus,
  EventFilter,
  EventHandler,
  EventPublishResult,
  EventSubscription,
} from "./types.js";
import { validateEvent } from "./validate.js";
import {
  deliverToSubscribers,
  subscribeToEvents,
  unsubscribeFromEvents,
} from "./subscribe.js";

/**
 * Creates an in-memory event bus for publish/subscribe within a process.
 */
export function createEventBus(): EventBus {
  const subscriptions = new Map<string, EventSubscription>();

  return {
    publish: (event: EcosystemEvent): EventPublishResult =>
      publishEvent(subscriptions, event),

    subscribe: (handler: EventHandler, filter?: EventFilter): EventSubscription =>
      subscribeToEvents(subscriptions, handler, filter),

    unsubscribe: (subscriptionId: string): boolean =>
      unsubscribeFromEvents(subscriptions, subscriptionId),
  };
}

/**
 * Publishes an event to all matching subscribers.
 */
export function publishEvent(
  subscriptions: Map<string, EventSubscription>,
  event: EcosystemEvent,
): EventPublishResult {
  const validation = validateEvent(event);
  if (!validation.valid) {
    return {
      success: false,
      event,
      deliveredCount: 0,
      errors: validation.errors,
    };
  }

  const { deliveredCount, errors } = deliverToSubscribers(
    subscriptions,
    event,
  );

  return {
    success: errors.length === 0,
    event,
    deliveredCount,
    errors,
  };
}
