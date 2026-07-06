import { describe, expect, it } from "vitest";
import { createEvent } from "../src/event.js";
import {
  deliverToSubscribers,
  filterEvents,
  subscribeToEvents,
  unsubscribeFromEvents,
} from "../src/subscribe.js";

const baseEvent = createEvent({
  id: "evt_sub",
  type: "search.index.updated",
  source: "search",
  timestamp: "2026-07-06T00:00:00.000Z",
  subject: { id: "idx_1", type: "index" },
  severity: "info",
});

describe("subscriptions", () => {
  it("filters events by type, subject, and severity", () => {
    const events = [
      baseEvent,
      createEvent({
        id: "evt_sub_2",
        type: "search.index.rebuilt",
        source: "search",
        timestamp: "2026-07-06T00:00:01.000Z",
        subject: { id: "idx_2" },
        severity: "warning",
      }),
    ];

    expect(
      filterEvents(events, { types: ["search.index.updated"] }),
    ).toHaveLength(1);
    expect(
      filterEvents(events, { subjectIds: ["idx_2"] }),
    ).toHaveLength(1);
    expect(
      filterEvents(events, { severities: ["warning"] }),
    ).toHaveLength(1);
  });

  it("registers and removes subscriptions", () => {
    const subscriptions = new Map();
    const handler = (): void => {
      /* noop */
    };

    const sub = subscribeToEvents(subscriptions, handler, {
      types: ["search.index.updated"],
    });

    expect(subscriptions.has(sub.id)).toBe(true);
    expect(unsubscribeFromEvents(subscriptions, sub.id)).toBe(true);
    expect(subscriptions.has(sub.id)).toBe(false);
  });

  it("delivers only to matching subscriptions", () => {
    const subscriptions = new Map();
    const received: string[] = [];

    subscribeToEvents(
      subscriptions,
      (event) => {
        received.push(event.id);
      },
      { correlationId: "corr_1" },
    );

    deliverToSubscribers(
      subscriptions,
      createEvent({
        ...baseEvent,
        id: "evt_no_corr",
        correlationId: undefined,
      }),
    );
    deliverToSubscribers(
      subscriptions,
      createEvent({
        ...baseEvent,
        id: "evt_corr",
        correlationId: "corr_1",
      }),
    );

    expect(received).toEqual(["evt_corr"]);
  });
});
