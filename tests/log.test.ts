import { describe, expect, it } from "vitest";
import { createEvent } from "../src/event.js";
import {
  appendEvent,
  createEventLog,
  findEventsByCausation,
  findEventsByCorrelation,
  findEventsBySubject,
  listEvents,
} from "../src/log.js";

function makeEvent(
  id: string,
  overrides: Partial<Parameters<typeof createEvent>[0]> = {},
) {
  return createEvent({
    type: "identity.user.created",
    source: "identity",
    timestamp: "2026-07-06T00:00:00.000Z",
    id,
    ...overrides,
  });
}

describe("event log", () => {
  it("appends and lists events in order", () => {
    const log = createEventLog();
    const first = makeEvent("evt_log_1");
    const second = makeEvent("evt_log_2", {
      type: "storage.object.updated",
      source: "storage",
    });

    log.append(first);
    log.append(second);

    expect(log.list()).toHaveLength(2);
    expect(log.list().map((e) => e.id)).toEqual(["evt_log_1", "evt_log_2"]);
  });

  it("filters listed events", () => {
    const log = createEventLog();
    log.append(makeEvent("evt_f1", { type: "identity.user.created" }));
    log.append(
      makeEvent("evt_f2", {
        type: "storage.object.updated",
        source: "storage",
        severity: "error",
      }),
    );

    const byType = listEvents(log.list(), { types: ["storage.object.updated"] });
    const bySeverity = listEvents(log.list(), { severities: ["error"] });

    expect(byType).toHaveLength(1);
    expect(byType[0]?.id).toBe("evt_f2");
    expect(bySeverity).toHaveLength(1);
  });

  it("finds events by correlation id", () => {
    const log = createEventLog();
    log.append(makeEvent("evt_c1", { correlationId: "corr_abc" }));
    log.append(makeEvent("evt_c2", { correlationId: "corr_xyz" }));
    log.append(makeEvent("evt_c3", { correlationId: "corr_abc" }));

    const related = findEventsByCorrelation(log.list(), "corr_abc");
    expect(related.map((e) => e.id)).toEqual(["evt_c1", "evt_c3"]);
  });

  it("finds events by subject id", () => {
    const log = createEventLog();
    log.append(
      makeEvent("evt_s1", { subject: { id: "doc_1", type: "document" } }),
    );
    log.append(
      makeEvent("evt_s2", { subject: { id: "doc_2", type: "document" } }),
    );

    const forSubject = findEventsBySubject(log.list(), "doc_1");
    expect(forSubject.map((e) => e.id)).toEqual(["evt_s1"]);
  });

  it("finds events by causation id", () => {
    const log = createEventLog();
    log.append(makeEvent("evt_parent"));
    log.append(makeEvent("evt_child", { causationId: "evt_parent" }));

    const caused = findEventsByCausation(log.list(), "evt_parent");
    expect(caused.map((e) => e.id)).toEqual(["evt_child"]);
  });

  it("rejects invalid events on append", () => {
    const events: ReturnType<typeof makeEvent>[] = [];
    const invalid = {
      ...makeEvent("evt_bad"),
      timestamp: "not-a-date",
    };

    expect(() => appendEvent(events, invalid)).toThrow(/timestamp/);
    expect(events).toHaveLength(0);
  });
});
