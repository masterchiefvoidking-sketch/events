import { describe, expect, it } from "vitest";
import {
  createEvent,
  eventWasCausedBy,
  eventsAreCorrelated,
} from "../src/event.js";

describe("createEvent", () => {
  it("creates a valid event with required fields", () => {
    const event = createEvent({
      id: "evt_001",
      type: "identity.user.created",
      source: "identity",
      timestamp: "2026-07-06T00:00:00.000Z",
    });

    expect(event.id).toBe("evt_001");
    expect(event.type).toBe("identity.user.created");
    expect(event.source).toBe("identity");
    expect(event.timestamp).toBe("2026-07-06T00:00:00.000Z");
    expect(event.severity).toBe("info");
    expect(event.payload).toEqual({});
    expect(event.metadata).toEqual({});
  });

  it("accepts optional actor, subject, and correlation fields", () => {
    const event = createEvent({
      id: "evt_002",
      type: "storage.object.updated",
      source: "storage",
      timestamp: "2026-07-06T00:00:00.000Z",
      actor: { id: "user_1", type: "user" },
      subject: { id: "obj_1", type: "document" },
      severity: "warning",
      correlationId: "corr_1",
      causationId: "evt_001",
      payload: { field: "title" },
      metadata: { version: 1 },
    });

    expect(event.actor).toEqual({ id: "user_1", type: "user" });
    expect(event.subject).toEqual({ id: "obj_1", type: "document" });
    expect(event.severity).toBe("warning");
    expect(event.correlationId).toBe("corr_1");
    expect(event.causationId).toBe("evt_001");
    expect(event.payload).toEqual({ field: "title" });
    expect(event.metadata).toEqual({ version: 1 });
  });

  it("rejects events missing required fields", () => {
    expect(() =>
      createEvent({
        id: "evt_bad",
        type: "",
        source: "identity",
        timestamp: "2026-07-06T00:00:00.000Z",
      }),
    ).toThrow(/type is required/);

    expect(() =>
      createEvent({
        id: "evt_bad",
        type: "identity.user.created",
        source: "",
        timestamp: "2026-07-06T00:00:00.000Z",
      }),
    ).toThrow(/source is required/);
  });

  it("rejects command-like event types", () => {
    expect(() =>
      createEvent({
        id: "evt_cmd",
        type: "command.send.notification",
        source: "notification",
        timestamp: "2026-07-06T00:00:00.000Z",
      }),
    ).toThrow(/command/);
  });

  it("rejects invalid severity values", () => {
    expect(() =>
      createEvent({
        id: "evt_sev",
        type: "identity.user.created",
        source: "identity",
        timestamp: "2026-07-06T00:00:00.000Z",
        severity: "urgent" as "info",
      }),
    ).toThrow(/severity/);
  });

  it("freezes events for immutability", () => {
    const event = createEvent({
      id: "evt_frozen",
      type: "identity.user.created",
      source: "identity",
      timestamp: "2026-07-06T00:00:00.000Z",
      payload: { name: "Ada" },
    });

    expect(Object.isFrozen(event)).toBe(true);
    expect(Object.isFrozen(event.payload)).toBe(true);
    expect(Object.isFrozen(event.metadata)).toBe(true);

    expect(() => {
      (event as { type: string }).type = "changed";
    }).toThrow();

    expect(() => {
      (event.payload as Record<string, unknown>).name = "changed";
    }).toThrow();
  });

  it("links correlated and causation events", () => {
    const cause = createEvent({
      id: "evt_cause",
      type: "workbench.task.started",
      source: "workbench",
      timestamp: "2026-07-06T00:00:00.000Z",
      correlationId: "corr_work",
    });

    const effect = createEvent({
      id: "evt_effect",
      type: "workbench.task.completed",
      source: "workbench",
      timestamp: "2026-07-06T00:00:01.000Z",
      correlationId: "corr_work",
      causationId: "evt_cause",
    });

    expect(eventsAreCorrelated(cause, effect)).toBe(true);
    expect(eventWasCausedBy(effect, cause)).toBe(true);
  });
});
