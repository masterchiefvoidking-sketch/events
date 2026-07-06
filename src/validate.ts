import {
  EVENT_SEVERITIES,
  type EcosystemEvent,
  type EventSeverity,
  type ValidationResult,
} from "./types.js";

const COMMAND_TYPE_PATTERN = /^(command|cmd|request|action)\./i;

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidSeverity(value: unknown): value is EventSeverity {
  return (
    typeof value === "string" &&
    (EVENT_SEVERITIES as readonly string[]).includes(value)
  );
}

function isValidIsoTimestamp(value: unknown): boolean {
  if (!isNonEmptyString(value)) {
    return false;
  }
  const parsed = Date.parse(value);
  return !Number.isNaN(parsed);
}

function validateActor(
  actor: EcosystemEvent["actor"],
  errors: string[],
): void {
  if (actor === undefined) {
    return;
  }
  if (!isNonEmptyString(actor.id)) {
    errors.push("actor.id must be a non-empty string when actor is provided");
  }
}

function validateSubject(
  subject: EcosystemEvent["subject"],
  errors: string[],
): void {
  if (subject === undefined) {
    return;
  }
  if (!isNonEmptyString(subject.id)) {
    errors.push(
      "subject.id must be a non-empty string when subject is provided",
    );
  }
}

/**
 * Validates an event against ecosystem rules.
 * Events must describe the past, include required fields, and must not be commands.
 */
export function validateEvent(event: unknown): ValidationResult {
  const errors: string[] = [];

  if (event === null || typeof event !== "object") {
    return { valid: false, errors: ["event must be a non-null object"] };
  }

  const candidate = event as Partial<EcosystemEvent>;

  if (!isNonEmptyString(candidate.id)) {
    errors.push("id is required and must be a non-empty string");
  }

  if (!isNonEmptyString(candidate.type)) {
    errors.push("type is required and must be a non-empty string");
  } else if (COMMAND_TYPE_PATTERN.test(candidate.type)) {
    errors.push(
      `type "${candidate.type}" appears to be a command; events must describe what happened, not what should happen`,
    );
  }

  if (!isNonEmptyString(candidate.source)) {
    errors.push("source is required and must be a non-empty string");
  }

  if (!isValidIsoTimestamp(candidate.timestamp)) {
    errors.push("timestamp is required and must be a valid ISO 8601 string");
  }

  if (!isValidSeverity(candidate.severity)) {
    errors.push(
      `severity must be one of: ${EVENT_SEVERITIES.join(", ")}`,
    );
  }

  if (
    candidate.payload === undefined ||
    candidate.payload === null ||
    typeof candidate.payload !== "object" ||
    Array.isArray(candidate.payload)
  ) {
    errors.push("payload must be a plain object");
  }

  if (
    candidate.metadata === undefined ||
    candidate.metadata === null ||
    typeof candidate.metadata !== "object" ||
    Array.isArray(candidate.metadata)
  ) {
    errors.push("metadata must be a plain object");
  }

  validateActor(candidate.actor, errors);
  validateSubject(candidate.subject, errors);

  if (
    candidate.correlationId !== undefined &&
    !isNonEmptyString(candidate.correlationId)
  ) {
    errors.push("correlationId must be a non-empty string when provided");
  }

  if (
    candidate.causationId !== undefined &&
    !isNonEmptyString(candidate.causationId)
  ) {
    errors.push("causationId must be a non-empty string when provided");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
