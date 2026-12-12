## MODIFIED Requirements

### Requirement: Unsupported status views have detectable errors

Crew SHALL reject unknown --view values with a nonzero usage exit and a stable unsupported-status-view diagnostic naming the value. Fleet SHALL require --json. Status without --view SHALL retain existing fields and order, allowing additive review, event-loop, auto-fix, context, handover and refusal facts. These additions SHALL NOT alter minimal fleet v1. Status SHALL not run the event controller, initiate recovery or query CI.

#### Scenario: New client probes unsupported view

- **WHEN** a caller supplies --view with an unknown name
- **THEN** Crew reports unsupported-status-view before discovery or status projection rather than silently returning full status

#### Scenario: View argument is missing or JSON is absent

- **WHEN** a caller supplies --view without a value or --view fleet without --json
- **THEN** Crew returns a clear usage error without starting discovery

#### Scenario: Legacy consumer still requests all history

- **WHEN** a caller requests status --all --json without --view
- **THEN** all historical rows and legacy fields remain alongside additive review, event-loop, auto-fix, context, handover and refusal facts, without CI requests or automated messages

### Requirement: Legacy tasks and orchestration commands remain compatible

Tasks without placement metadata SHALL retain combined inheritance and remain reportable and finishable without bulk migration. Space contracts SHALL stay compatible across lifecycle commands; end SHALL release ownership without moving work. Status SHALL NOT reconcile spaces. Additive event-loop, auto-fix, context, handover and refusal facts SHALL preserve the minimal fleet contract. Missing auto-review fields SHALL mean manual mode; missing auto-fix consent SHALL remain review-only.

#### Scenario: Updated tool loads an old running task

- **WHEN** a pre-change combined task is loaded after per-project mode is enabled
- **THEN** status, wait, tell, review, replacement and finish still work and do not move the existing worker or infer project placement from the current setting

#### Scenario: Coordinator releases a mixed home

- **WHEN** the coordinator runs end while combined and project-bound workers exist
- **THEN** ownership is released and the existing workers, task bindings and occupied spaces remain untouched

#### Scenario: Another coordinator starts with earlier-session tasks

- **WHEN** a mixed home is released, another coordinator starts it and changes the mode
- **THEN** earlier-session terminals remain unchanged, new independent tasks use the newly saved mode, and earlier tasks' reviews, replacements and finish use their original placement and ownership evidence

#### Scenario: An inspector reads fleet status

- **WHEN** a non-owner requests ordinary JSON or minimal fleet status for a mixed layout
- **THEN** the specified output contracts are preserved and no space mutation occurs; only explicit discovery may publish a verified PR URL to a task's recorded terminal

#### Scenario: Combined-fix obligations survive context renewal

- **WHEN** an opted-in author renews context after a combined fix was delivered or prepared
- **THEN** its exact action, packet references, consent and failed-round budget survive; delivered messages remain canonical follow-ups and no extra fix message or review round is created by renewal

#### Scenario: Refusal pauses automatic combined repair

- **WHEN** an author has an unresolved policy/content refusal while a combined fix would otherwise be eligible
- **THEN** the refusal requires a person instead of an automatic rework message, and automatic repair cannot clear the refusal or reset its existing obligation/budget

## ADDED Requirements

### Requirement: Context handovers and refusal escalations are visible as passive facts and wait events

Plain status and wait SHALL expose task-qualified context handover and refusal escalation lines. Full JSON SHALL add context/handover/refusal facts; fleet v1 SHALL remain unchanged. Default wait SHALL wake on new handover or person-needed events; --all SHALL retain its task barrier. Status SHALL not initiate recovery. Refusal lines SHALL name task, provider and verbatim diagnostic; controls MAY be escaped for safe single-line display while raw JSON retains the exact text.

#### Scenario: Context renewal occurs

- **WHEN** an owning wait safely renews context
- **THEN** it names the task, cause and replacement in one event line and returns without waiting for unrelated tasks

#### Scenario: Handover is unsafe

- **WHEN** dirty busy work, unknown evidence or an unconfirmed stop prevents context takeover
- **THEN** wait/status expose one reason, retain work and do not report a successful replacement

#### Scenario: Policy refusal requires a person

- **WHEN** a refusal persists after at most one notice
- **THEN** wait returns needs-a-person with the task, provider and full verbatim diagnostic in one line, status exposes the same facts, and neither command automatically relaunches the worker

#### Scenario: Inspector reads context status

- **WHEN** a non-owner reads ordinary/full status or minimal fleet
- **THEN** full status may show recognized usage and saved handover facts without action, while fleet retains its exact minimal fields and no additional terminal reads
