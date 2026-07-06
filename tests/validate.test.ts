import { describe, expect, it } from "vitest";
import { createEvent } from "../src/event.js";
import { validateEvent } from "../src/validate.js";

describe("validateEvent", () => {
  it("accepts a well-formed event", () => {
    const event = createEvent({
      id: "evt_valid",
      type: "identity.user.created",
      source: "identity",
      timestamp: "2026-07-06T00:00:00.000Z",
      actor: { id: "user_1" },
      subject: { id: "user_1", type: "user" },
    });

    const result = validateEvent(event);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("rejects missing required fields", () => {
    const result = validateEvent({
      id: "",
      type: "",
      source: "",
      timestamp: "",
      severity: "info",
      payload: {},
      metadata: {},
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain("id is required and must be a non-empty string");
    expect(result.errors).toContain("type is required and must be a non-empty string");
    expect(result.errors).toContain("source is required and must be a non-empty string");
    expect(result.errors).toContain(
      "timestamp is required and must be a valid ISO 8601 string",
    );
  });

  it("rejects command-like types", () => {
    const result = validateEvent({
      id: "evt_cmd",
      type: "request.process.payment",
      source: "billing",
      timestamp: "2026-07-06T00:00:00.000Z",
      severity: "info",
      payload: {},
      metadata: {},
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("command"))).toBe(true);
  });

  it("rejects invalid severity", () => {
    const result = validateEvent({
      id: "evt_sev",
      type: "identity.user.created",
      source: "identity",
      timestamp: "2026-07-06T00:00:00.000Z",
      severity: "urgent",
      payload: {},
      metadata: {},
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("severity"))).toBe(true);
  });

  it("rejects invalid subject when provided", () => {
    const result = validateEvent({
      id: "evt_subj",
      type: "storage.object.updated",
      source: "storage",
      timestamp: "2026-07-06T00:00:00.000Z",
      severity: "info",
      subject: { id: "" },
      payload: {},
      metadata: {},
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      "subject.id must be a non-empty string when subject is provided",
    );
  });

  it("rejects non-object input", () => {
    expect(validateEvent(null).valid).toBe(false);
    expect(validateEvent("event").valid).toBe(false);
  });
});
