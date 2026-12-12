## MODIFIED Requirements

### Requirement: Review and wait follow report-time handoffs

Crew SHALL allow reported ship review alongside CI and working ship review of its verified pushed PR head. Review SHALL use an isolated fixed-head copy without changing or stopping the author. Manual reported tasks without a readable open PR SHALL retain local-head review. Manual-mode wait SHALL return reports without querying CI or sending failed-check follow-ups; automatic tasks SHALL also expose their head-bound review and CI events.

#### Scenario: Review runs alongside CI

- **WHEN** a ship worker reports while its PR checks are pending, failed, cancelled, skipped, absent or unavailable
- **THEN** crew can start its review without a CI-readiness gate, using the exact fixed head in an isolated copy

#### Scenario: Worker is still working

- **WHEN** review is requested before the worker reports and its exact open PR has a verifiable published head
- **THEN** crew reviews that head without requiring a report, waiting for CI, stopping the worker or changing the ship copy, even when local work is ahead or dirty

#### Scenario: Reported ship settles immediately

- **WHEN** wait observes a reported manual-mode ship regardless of PR or CI state
- **THEN** it returns the report without GitHub check reads, checkout movement, automatic failed-check tells or check-based needs-a-person escalation

#### Scenario: Working ship has no proven published head

- **WHEN** a working ship has no readable identity-matched open PR head
- **THEN** explicit review explains why it cannot review published work instead of substituting an unpushed local commit

### Requirement: Coordinator instructions use the parallel fix loop

Crew's coordinator instructions SHALL keep an event wait active for outstanding work, re-entering after each event. Instructions SHALL explain opt-in automatic review/rework, manual equivalents, classified findings, fix-only subsequent review and escalation after two failed rounds. Merge readiness SHALL require covered approval and green required checks. New scope SHALL start a new task; existing homes SHALL refresh rules at start. Merging SHALL remain the person's unless explicitly authorized.

#### Scenario: Implementation is reported

- **WHEN** a coordinator follows the installed template after a worker reports pushed implementation
- **THEN** it starts or follows automatic review without waiting for CI or the delivery bot and combines resulting failures and blockers in one fix round

#### Scenario: Only follow-ups remain

- **WHEN** a review approves with FOLLOW-UP findings and required checks are green
- **THEN** the coordinator queues follow-ups without holding the merge, and asks the person after two rounds that still fail

#### Scenario: Existing home starts the new tool

- **WHEN** an existing home starts Crew after crew update installs a changed coordinator template
- **THEN** crew start rewrites its coordinator instructions with the current loop without manual edits

#### Scenario: One result arrives while other tasks continue

- **WHEN** wait returns a report, review, CI or handover event with outstanding work remaining
- **THEN** the coordinator handles that event and waits again rather than waiting for the person to request status

### Requirement: Minimal review labels have explicit lifecycle limitations

Crew SHALL retain Build, Review and Approved roles without a new approval-waiting-for-CI label. Automatic review/rework SHALL use the existing advisory lifecycle hooks; manual-mode reported wait and status SHALL not signal labels. No background label sweep, lease or pending-label protocol SHALL be added. Abandoned reviews SHALL retain last-local-reviewer restoration safeguards. Closed/merged PRs SHALL receive no new role assignments.

#### Scenario: Reviewer stops without a valid verdict

- **WHEN** the last active local reviewer stops without a verdict
- **THEN** crew removes activity and restores the saved unambiguous prior role, or none, unless a newer verdict or follow-up superseded it

#### Scenario: Reviewers overlap

- **WHEN** the first of two legacy overlapping reviewers on one PR reports a valid verdict
- **THEN** its activity removal is attempted even while the second reviewer runs, while abandonment cleanup waits for the last active local reviewer

#### Scenario: Status is inspected

- **WHEN** ordinary or explicit PR-discovery status is read
- **THEN** GitHub label signaling performs no requests or metadata writes and adds no pending-label display; only explicit discovery may publish verified PR terminal metadata

#### Scenario: Worker is sent follow-up work

- **WHEN** a successful tell or relaunch reopens a ship with an existing managed assignment on an open PR
- **THEN** crew selects Build using today's current name for the stable changes-needed role, without inventing a fourth managed label

#### Scenario: Current names change later

- **WHEN** the manifest renames the changes-needed role from today's Rework name to Build
- **THEN** all hooks use the same new name and historical aliases through one role table, without changing verdict parsing

### Requirement: Unsupported status views have detectable errors

Crew SHALL reject unknown --view values with a nonzero usage exit and a stable unsupported-status-view diagnostic naming the value. Fleet SHALL require --json. Status without --view SHALL retain existing fields and order, allowing additive review context, event-loop and context-handover facts. These additions SHALL NOT alter minimal fleet v1. Status SHALL not run the event controller or query CI.

#### Scenario: New client probes unsupported view

- **WHEN** a caller supplies --view with an unknown name
- **THEN** Crew reports unsupported-status-view before discovery or status projection rather than silently returning full status

#### Scenario: View argument is missing or JSON is absent

- **WHEN** a caller supplies --view without a value or --view fleet without --json
- **THEN** Crew returns a clear usage error without starting discovery

#### Scenario: Legacy consumer still requests all history

- **WHEN** a caller requests status --all --json without --view
- **THEN** all historical rows and legacy fields remain present alongside additive review, event-loop and context-handover facts, without CI requests or automated messages

### Requirement: Legacy tasks and orchestration commands remain compatible

Tasks without placement metadata SHALL retain combined inheritance and remain reportable and finishable without bulk migration. Space contracts SHALL stay compatible across lifecycle commands; end SHALL release ownership without moving work. Status SHALL NOT reconcile spaces. Additive full-status event-loop and context-handover facts SHALL preserve the minimal fleet contract. Missing auto-review fields SHALL mean manual mode.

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

## ADDED Requirements

### Requirement: Automatic review follows the newest published head

Crew SHALL offer per-task --auto-review at ship spawn. While the owner waits, each implementation report or newly observed pushed PR head SHALL schedule fixed-head review alongside CI. Only one reviewer SHALL run per ship; a newer head SHALL supersede pending older heads. Duplicate observations SHALL not launch duplicate reviews. Plan-only reports SHALL await approval, not automatic implementation review.

#### Scenario: Push arrives before a report

- **WHEN** the owner's wait observes a new verified PR head on an automatic working ship
- **THEN** an isolated reviewer starts for that head while the author continues

#### Scenario: Multiple checkpoints arrive during review

- **WHEN** heads B and C are pushed while head A is under review
- **THEN** at most one reviewer remains running, C replaces B as pending, and A's result cannot approve or request fixes for C

#### Scenario: Repeated observation or concurrent commands

- **WHEN** multiple owner commands observe the same head or request review while one is already active
- **THEN** they reuse or report the active review rather than launch a second reviewer for the task

#### Scenario: Plan is reported

- **WHEN** a workflow worker reports Plan rather than Implementation
- **THEN** crew exposes the plan event without launching automatic implementation review or sending automatic rework

### Requirement: Automatic rework combines review and required CI

For automatic tasks, Crew SHALL combine a head's completed review and settled required CI into one rework message containing its SHA, report path, BLOCKING and FOLLOW-UP lists, and failing required job names/links. The first failed round SHALL request one fix; the second SHALL ask the coordinator to involve the person. Unknown evidence SHALL not count as green or a failed round. Manual commands SHALL remain available.

#### Scenario: Review and CI finish in either order

- **WHEN** the current head's review requests changes or required CI fails, and both sources have settled
- **THEN** crew sends exactly one combined rework message regardless of result order, including empty finding or failure lists explicitly when applicable

#### Scenario: Only CI fails

- **WHEN** the head's review approves but a required job fails
- **THEN** automatic rework identifies that job and its link without manufacturing a negative review verdict

#### Scenario: Only follow-ups remain

- **WHEN** review approves with only FOLLOW-UP findings and required checks are green on the covered current head
- **THEN** wait announces approval and green checks, leaves merge authority unchanged and exposes follow-ups without requesting rework

#### Scenario: A fix fails again

- **WHEN** the fix head completes the second failed combined review/CI round
- **THEN** crew returns a needs-a-person event and sends no second automatic fix message or third automated review/fix round

#### Scenario: Head changes or evidence is unavailable

- **WHEN** the PR advances, a required check reruns, or required-check evidence is unavailable
- **THEN** crew withholds stale readiness and stale rework, reports unavailable evidence when applicable and evaluates only the latest proven head and attempts

### Requirement: Wait returns the first relevant task event

Crew wait with multiple IDs SHALL return when any selected task reports, fails, stops, needs a person, or has a review, CI or context/provider-handover event, naming its task and head where applicable. --all SHALL preserve the old all-task terminal/report barrier while still processing automatic tasks. Durable event consumption SHALL survive wait restart without losing later events or repeating automatic actions. Timeout SHALL remain exit 124; needs-a-person SHALL remain exit 7.

#### Scenario: First report wakes the coordinator

- **WHEN** one selected task reports while another remains working
- **THEN** default wait prints the first task's event and returns success without treating the other task as timed out

#### Scenario: Review or CI finishes before the author

- **WHEN** a selected ship's reviewer or head-bound CI produces a new result while the ship is working
- **THEN** wait identifies the ship, event source, reviewer or check and head without requiring the reviewer ID as an additional argument

#### Scenario: Old barrier is requested

- **WHEN** wait --all observes one reported task and one still working task
- **THEN** it keeps waiting until all tasks settle or the timeout expires, matching the previous barrier behavior

#### Scenario: Another wait follows an event

- **WHEN** the coordinator waits again for an automatic task after consuming its report or result
- **THEN** the old report does not starve newer review/CI/push events, and unconsumed events remain available after restart

#### Scenario: Inspector waits

- **WHEN** a non-owner waits for selected tasks
- **THEN** it can observe results but cannot start reviewers, send automatic fixes, replace workers or consume the owner's delivery cursor
