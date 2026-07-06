# Non-Goals

This repository deliberately does **not** implement the following. If you need these capabilities, build or use a different repository.

## Events do not schedule future work

The **scheduler** repository may emit events when scheduled time arrives. This package does not run timers, cron jobs, or delayed execution.

## Events do not send notifications

The **notification** repository may subscribe to events and deliver alerts. This package does not send email, push notifications, or messages.

## Events do not run commands

Events describe what happened. They do not instruct other systems to perform actions. Command-like event types are rejected by validation.

## Events do not replace storage

The **storage** repository persists data durably. The in-memory event log here is a helper, not a database. Do not use it as the system of record.

## Events do not decide business logic

Events carry facts. Interpreting those facts — deciding what to do next — is the responsibility of consuming systems. This package has no rules engine, no workflow orchestration, and no policy evaluation.

## Additional non-goals

- No workflow engine or state machine
- No task runner or job queue
- No AI reasoning or inference
- No UI or workbench
- No network transport or message broker
- No authentication or authorization
- No schema registry (use **contracts** for shared shapes)
- No full-text search (use **search** for indexing)

## The boundary

```
Producer → createEvent() → publish/log → Consumer decides what to do
                                              ↑
                                    NOT this package's job
```

Events answer **what happened**. Everything else is downstream.
