## ADDED Requirements

### Requirement: Automatic fix mode preserves existing task consent

New --auto-review ship admissions SHALL record whether automatic combined fixes are enabled. Existing tasks without that saved consent SHALL remain review-only or manual. Only the owning wait SHALL aggregate automatic rework; status, inspectors, Plan reports and manual-mode tasks SHALL not send automatic fixes. Manual review, tell and land SHALL remain available.

#### Scenario: Existing task is loaded

- **WHEN** an older home contains a manual task or an auto-review task lacking automatic-fix consent
- **THEN** the task retains its previous behavior without automatic rework or bulk migration

#### Scenario: Owner waits on a new automatic ship

- **WHEN** a ship admitted with automatic fixes enabled reaches an implementation head
- **THEN** the owner can combine its review and required CI while the worker and reviewer continue normally

### Requirement: Required CI evidence is exact-head and authoritative

Automatic fixes SHALL distinguish green, failed, pending, positively absent and unavailable required-check evidence for the verified PR repository, branch and head. Effective requirements, required producer identities and latest attempts SHALL be respected. Optional failures, empty rollups, stale attempts and advisory labels SHALL NOT establish required failure or green readiness. Missing evidence SHALL fail closed without changing repository policy.

#### Scenario: Optional check fails

- **WHEN** required checks pass but a proven optional job fails
- **THEN** that optional failure alone does not request automatic rework

#### Scenario: Required check reruns

- **WHEN** a required check has a newer pending or completed attempt
- **THEN** the newer attempt supersedes its older success or failure for this head

#### Scenario: Requirements are unknown or absent

- **WHEN** required-policy evidence is denied, incomplete, empty or positively establishes no required checks
- **THEN** unknown evidence stays unavailable, while proven absence is reported explicitly without claiming green CI or triggering a CI-failure round

### Requirement: Settled review and required CI produce one combined rework packet

For an opted-in implementation head, a blocking review and/or failed required CI SHALL produce one rework request once both sources settle. The request SHALL include the head, review report path, complete BLOCKING and FOLLOW-UP lists, and failing required job names with links. Long findings SHALL remain lossless through a durable packet delivered by one short message. FOLLOW-UP-only findings SHALL not request a fix.

#### Scenario: Results arrive in either order

- **WHEN** review and required CI settle for the same current head, in either order
- **THEN** one combined request includes both sources and explicitly marks empty lists rather than sending separate review and CI requests

#### Scenario: Only CI fails

- **WHEN** review approves but required CI fails
- **THEN** the request names failing required jobs and links without fabricating a CHANGES NEEDED verdict

#### Scenario: Message delivery is ambiguous

- **WHEN** a command crashes or Core cannot prove whether a prepared request was delivered
- **THEN** a later wait does not blindly duplicate it and instead exposes the uncertain delivery for a person

#### Scenario: Worker is unavailable

- **WHEN** the current author is gone, blocked on permission or cannot be verified
- **THEN** crew preserves the packet and asks for attention without composing an answer or starting an unauthorized writer

### Requirement: Automatic combined fixes stop after two failed rounds

A task SHALL send at most one automatic fix request after its first failed combined round. A second failed round on the resulting fix SHALL emit needs-a-person and stop automated review/fix cycling. Repeated polls, reports, check attempts, provider/session changes and individual failing jobs SHALL NOT increment the failed-round count. Manual coordinator commands SHALL remain the escape hatch.

#### Scenario: First fix fails

- **WHEN** the first automatic fix head finishes with blocking findings or failed required CI
- **THEN** wait asks the coordinator to involve the person without a second automatic fix message or third automated review round

#### Scenario: Same obligation is observed again

- **WHEN** concurrent or restarted waits observe the same failed head or rerun
- **THEN** the first request and failed-round count remain idempotent

### Requirement: Readiness notices remain fresh and do not merge

Covered review approval plus verified green required checks SHALL emit one head-qualified wait notice. A later push, pending rerun or lost evidence SHALL withdraw that claim. Proven zero requirements SHALL produce a distinct no-required-checks notice. FOLLOW-UP work SHALL remain visible for separate backlog work, not mandatory fix scope. No automatic action SHALL merge, arm auto-merge or certify full GitHub mergeability.

#### Scenario: Approval and checks are green

- **WHEN** approval covers the current head and its required checks are green
- **THEN** wait announces that state, names the head and leaves merging to the person

#### Scenario: Head advances before an action

- **WHEN** the PR changes before rework delivery or readiness publication
- **THEN** stale findings or CI cannot request fixes for or approve the replacement head

#### Scenario: Follow-ups are the only findings

- **WHEN** approval and required CI are satisfied with only FOLLOW-UP findings
- **THEN** crew exposes those findings for separate backlog work without holding the merge or adding them to required fix scope
