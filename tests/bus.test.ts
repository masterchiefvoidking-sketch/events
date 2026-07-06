import { describe, expect, it } from "vitest";
import { createEventBus, publishEvent } from "../src/bus.js";
import { createEvent } from "../src/event.js";
import { subscribeToEvents } from "../src/subscribe.js";

function sampleEvent(overrides: Parameters<typeof createEvent>[0] = {}) {
  return createEvent({
    id: "evt_bus_1",
    type: "identity.user.created",
    source: "identity",
    timestamp: "2026-07-06T00:00:00.000Z",
    ...overrides,
  });
}

describe("event bus", () => {
  it("publishes events to subscribers", () => {
    const bus = createEventBus();
    const received: string[] = [];

    bus.subscribe((event) => {
      received.push(event.id);
    });

    const event = sampleEvent();
    const result = bus.publish(event);

    expect(result.success).toBe(true);
    expect(result.deliveredCount).toBe(1);
    expect(received).toEqual(["evt_bus_1"]);
  });

  it("supports unsubscribe behavior", () => {
    const bus = createEventBus();
    const received: string[] = [];

    const subscription = bus.subscribe((event) => {
      received.push(event.id);
    });

    bus.publish(sampleEvent({ id: "evt_1" }));
    expect(bus.unsubscribe(subscription.id)).toBe(true);
    bus.publish(sampleEvent({ id: "evt_2" }));

    expect(received).toEqual(["evt_1"]);
    expect(bus.unsubscribe(subscription.id)).toBe(false);
  });

  it("filters subscriptions by type", () => {
    const bus = createEventBus();
    const received: string[] = [];

    bus.subscribe(
      (event) => {
        received.push(event.type);
      },
      { types: ["storage.object.updated"] },
    );

    bus.publish(
      sampleEvent({ id: "evt_a", type: "identity.user.created" }),
    );
    bus.publish(
      sampleEvent({
        id: "evt_b",
        type: "storage.object.updated",
        source: "storage",
      }),
    );

    expect(received).toEqual(["storage.object.updated"]);
  });

  it("filters subscriptions by subject", () => {
    const bus = createEventBus();
    const received: string[] = [];

    bus.subscribe(
      (event) => {
        received.push(event.subject?.id ?? "none");
      },
      { subjectIds: ["doc_42"] },
    );

    bus.publish(
      sampleEvent({
        id: "evt_sub_a",
        subject: { id: "doc_1" },
      }),
    );
    bus.publish(
      sampleEvent({
        id: "evt_sub_b",
        subject: { id: "doc_42" },
      }),
    );

    expect(received).toEqual(["doc_42"]);
  });

  it("filters subscriptions by severity", () => {
    const bus = createEventBus();
    const received: string[] = [];

    bus.subscribe(
      (event) => {
        received.push(event.severity);
      },
      { severities: ["error", "critical"] },
    );

    bus.publish(sampleEvent({ id: "evt_i", severity: "info" }));
    bus.publish(sampleEvent({ id: "evt_e", severity: "error" }));

    expect(received).toEqual(["error"]);
  });

  it("isolates subscriber errors without stopping delivery", () => {
    const subscriptions = new Map();
    subscribeToEvents(subscriptions, () => {
      throw new Error("subscriber failed");
    });
    subscribeToEvents(subscriptions, () => {
      /* ok */
    });

    const result = publishEvent(
      subscriptions,
      sampleEvent({ id: "evt_err" }),
    );

    expect(result.deliveredCount).toBe(1);
    expect(result.success).toBe(false);
    expect(result.errors[0]).toContain("subscriber failed");
  });

  it("rejects invalid events on publish", () => {
    const bus = createEventBus();
    const invalid = {
      ...sampleEvent(),
      source: "",
    };

    const result = bus.publish(invalid);
    expect(result.success).toBe(false);
    expect(result.deliveredCount).toBe(0);
    expect(result.errors).toContain("source is required and must be a non-empty string");
  });
});
