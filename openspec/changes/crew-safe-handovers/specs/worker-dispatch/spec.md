## ADDED Requirements

### Requirement: Context renewal has a validated limit

Crew SHALL provide a persistent context-use limit, default 100 percent, configurable to a finite positive percentage. Missing legacy configuration SHALL use that default. The owning coordinator SHALL control the setter, and invalid input SHALL leave configuration unchanged. Context renewal SHALL apply only to unfinished working tasks with recovery enabled.

#### Scenario: Limit is absent or invalid

- **WHEN** an existing home lacks the limit or receives zero, negative, nonfinite or malformed input
- **THEN** absence means 100 percent, while invalid explicit input is refused without a write

#### Scenario: Limit is crossed

- **WHEN** a recognized current status line reports usage strictly greater than the configured limit
- **THEN** the owning wait can attempt safe renewal, while equality alone does not trigger it

### Requirement: Context evidence comes from recognized current status lines

Crew SHALL recognize context usage only from supported harness status-line formats tied to the current worker. Missing, stale, ambiguous or unsupported evidence SHALL remain unknown. Arbitrary task prose, quota percentages and old transcript examples SHALL NOT trigger context replacement. Status inspection SHALL not send recovery input.

#### Scenario: Screen mentions percentages outside context status

- **WHEN** terminal prose mentions 180 percent, a quota percentage or a quoted old status line
- **THEN** crew does not infer context exhaustion from that text

### Requirement: Automatic takeovers preserve all working-copy state

Automatic context or refusal takeover SHALL require the owning recovery-enabled wait, current generation and confirmed session stop. Clean or fully committed work SHALL permit takeover; uncommitted source SHALL permit it only when the old worker was proven idle before stopping. Unknown Git/Core evidence, protected operations or locks SHALL defer action. No takeover SHALL discard, stash, reset or overwrite work.

#### Scenario: Busy worker is dirty

- **WHEN** an over-limit or policy-refused worker is busy with staged, unstaged or non-ignored untracked changes
- **THEN** crew defers takeover and exposes one reason line rather than killing it or launching a second writer

#### Scenario: Idle worker has uncommitted work

- **WHEN** the worker is proven idle and its copy contains uncommitted changes
- **THEN** takeover preserves those files and explicitly describes them to the replacement

#### Scenario: Work changes while stopping

- **WHEN** a previously busy clean worker writes uncommitted work during confirmed shutdown
- **THEN** crew retains the copy and asks for a person instead of treating the stopped session as the idle exception

### Requirement: Takeover briefs preserve task and session continuity

A takeover SHALL use a durable brief containing the original task, latest available report/review requests, PR/head facts, local branch/commits, Git status and dirty-file inventory. It SHALL preserve task identity, placement, terminal ownership history, fixed review head and pending review/CI obligations. Long multiline text SHALL use lossless spooling. Context renewal SHALL allow the same available saved profile without consuming its quota fallback chain.

#### Scenario: Singleton needs fresh context

- **WHEN** a task's only permitted profile remains usable but its session exceeds the context limit
- **THEN** crew can start a fresh session of that profile in the same copy without borrowing a global candidate or exhausting quota fallback

#### Scenario: Takeover contains long or quoted text

- **WHEN** brief/report/Git details contain long multiline text, Unicode, quotes or shell metacharacters
- **THEN** the replacement receives them without truncation or shell interpretation

#### Scenario: Worker is a reviewer or a fix is pending

- **WHEN** a reviewer or author receives a fresh session
- **THEN** the fixed review target, pending fix obligation, approval evidence and failure-round budget remain unchanged solely by the session change

#### Scenario: Fresh session is immediately over-full

- **WHEN** a replacement immediately exceeds the limit again without healthy context or task progress
- **THEN** crew reports the condition for a person rather than creating an unbounded renewal loop

### Requirement: Provider refusals have distinct recovery

Crew SHALL distinguish explicit current stopped policy/content refusals from transient errors. The owning wait SHALL select an available saved candidate of a different proven provider without more than one continuation; immediate handover is preferred. The new provider SHALL independently evaluate the unchanged task with the prior refusal reason. Crew SHALL not conceal or rewrite refusals to evade policy, or weaken safety settings.

#### Scenario: Codex refuses a review

- **WHEN** a currently stopped reviewer reports `Codex error: This content was flagged for possible cybersecurity risk`
- **THEN** crew uses refusal recovery rather than the three-message network retry schedule and preserves that reason in the takeover brief

#### Scenario: One continuation already occurred

- **WHEN** a policy refusal is recognized after one continuation message
- **THEN** no further continuation is sent, and crew hands over or asks for a person

#### Scenario: Error is ordinary or a person is needed

- **WHEN** evidence is a transient network error, quota/login stop, genuine permission/question or old refusal text while working
- **THEN** existing error, quota and permission safeguards apply rather than refusal-specific recovery

### Requirement: Refusal preferences rank only permitted different providers

Crew SHALL accept task and project preferred provider orders, with task preference winning and the admitted choice saved. Preferences SHALL rank only the task's saved authorized candidates, not add providers or borrow another coordinator policy. Different harnesses, accounts or models of the same provider SHALL not qualify as different providers. Unknown identity or exhausted alternatives SHALL require a person, not a retry loop.

#### Scenario: Preferred provider is unavailable

- **WHEN** the preferred different-provider candidate is unusable but another permitted different provider remains
- **THEN** crew follows the saved preference/candidate order and records the reason without widening the chain

#### Scenario: Provider is ambiguous or already refused

- **WHEN** a candidate has ambiguous provider identity, conflicts with known identity or belongs to a provider already refused for this obligation
- **THEN** it cannot be selected as a different-provider escape and crew chooses another proven alternative or escalates

#### Scenario: Current coordinator or project preference changes

- **WHEN** coordinator identity or project preferences change after task admission
- **THEN** automatic refusal recovery retains the saved task policy rather than silently rebuilding it

### Requirement: Recovery authority remains bounded

Non-owner waits, --no-fallback and CREW_NO_FALLBACK=1 SHALL prevent both new takeover paths. Reported/completed workers SHALL not be renewed merely for high context usage. Permission or trust prompts SHALL never be answered automatically. Automatic takeover SHALL not merge, alter provider policies or reset review/fix budgets.

#### Scenario: Recovery is disabled

- **WHEN** a non-owner inspects an over-limit/refused worker or recovery is disabled
- **THEN** evidence may be displayed but no replacement or continuation is initiated
