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

Automatic context takeover SHALL require the owning recovery-enabled wait, current generation and confirmed session stop. Clean or fully committed work SHALL permit takeover; uncommitted source SHALL permit it only when the old worker was proven idle before stopping. Unknown Git/Core evidence, protected operations or locks SHALL defer action. No takeover SHALL discard, stash, reset or overwrite work.

#### Scenario: Busy worker is dirty

- **WHEN** an over-limit worker is busy with staged, unstaged or non-ignored untracked changes
- **THEN** crew defers takeover and exposes one reason line rather than killing it or launching a second writer

#### Scenario: Idle worker resumes during Git inspection

- **WHEN** dirty work was initially idle but current Core evidence after Git inspection shows working, blocked or unknown
- **THEN** crew defers without killing the worker or launching a second writer

#### Scenario: Idle worker has uncommitted work

- **WHEN** the worker is proven idle and its copy contains uncommitted changes
- **THEN** takeover preserves those files and explicitly describes them to the replacement

#### Scenario: Work changes while stopping

- **WHEN** a previously busy clean worker writes uncommitted work during confirmed shutdown
- **THEN** crew retains the copy and asks for a person instead of treating the stopped session as the idle exception

### Requirement: Takeover briefs preserve task and session continuity

A takeover SHALL use a durable brief containing the original task, canonical coordinator follow-ups, latest report/review requests, PR/head facts, local branch/commits, Git status and dirty-file inventory. It SHALL preserve task identity, placement, terminal ownership history, fixed review head and pending review/CI obligations. Long multiline text SHALL use lossless spooling. Context renewal SHALL allow the same available saved profile without consuming its quota fallback chain.

#### Scenario: Singleton needs fresh context

- **WHEN** a task's only permitted profile remains usable but its session exceeds the context limit
- **THEN** crew can start a fresh session of that profile in the same copy without borrowing a global candidate or exhausting quota fallback

#### Scenario: Takeover contains long or quoted text

- **WHEN** brief/report/Git details contain long multiline text, Unicode, quotes or shell metacharacters
- **THEN** the replacement receives them without truncation or shell interpretation

#### Scenario: Coordinator changes the assignment before renewal

- **WHEN** the coordinator sends approval, revised requirements or rework through crew tell and the worker later renews
- **THEN** canonical full messages and delivery receipts survive in chronological order and appear in the takeover brief; missing legacy message text requires a person

#### Scenario: Worker is a reviewer or a fix is pending

- **WHEN** a reviewer or author receives a fresh session
- **THEN** the fixed review target, pending fix obligation, approval evidence and failure-round budget remain unchanged solely by the session change

#### Scenario: Fresh session is immediately over-full

- **WHEN** a replacement immediately exceeds the limit again without healthy context or task progress
- **THEN** crew reports the condition for a person rather than creating an unbounded renewal loop

### Requirement: Provider refusals require bounded human escalation

Crew SHALL distinguish explicit current stopped policy/content refusals from transient errors. The owning recovery-enabled wait SHALL send at most one notice for a refusal and mark a repeated refusal as needing a person. An existing continuation SHALL count toward that limit. Crew SHALL never automatically relaunch or switch providers because of a refusal, rewrite a refused request or weaken safety settings.

#### Scenario: Codex refuses a review

- **WHEN** a currently stopped reviewer reports `Codex error: This content was flagged for possible cybersecurity risk`
- **THEN** crew preserves that diagnostic, permits at most one notice to preserve/report work and escalates continued refusal to a person instead of using the network retry schedule

#### Scenario: One continuation already occurred

- **WHEN** a policy refusal is recognized after a continuation message for the same stop
- **THEN** no further notice is sent and crew reports needs-a-person without starting another worker

#### Scenario: Wait restarts after escalation

- **WHEN** another wait observes the same worker/assignment after refusal escalation
- **THEN** the durable person-needed fact prevents further notices or automatic quota/context replacement

#### Scenario: Stale quota recovery races refusal escalation

- **WHEN** one wait read quota or network evidence before another wait durably records an active refusal
- **THEN** automatic relaunch revalidates the refusal under its replacement transaction and cannot stop or replace that worker; explicit manual relaunch remains unchanged

#### Scenario: Error is ordinary or a person is needed

- **WHEN** evidence is a transient network error, quota/login stop, genuine permission/question or old refusal text while working
- **THEN** existing network/quota behavior remains unchanged and genuine permission/questions receive no automatic answer

### Requirement: Refusal context and work remain unchanged

Crew SHALL preserve the task, working copy, saved policy, fixed reviewer target, approval and optional review/fix obligations during refusal escalation. Additive facts SHALL retain the provider or explicit unknown identity and complete verbatim terminal diagnostic. Only a person's explicit decision SHALL authorize a manual relaunch; no provider preference configuration or refusal candidate selection SHALL be added.

#### Scenario: Refused worker has dirty work

- **WHEN** a refused task has staged, unstaged, untracked or unpublished work
- **THEN** escalation does not kill its terminal, mutate or dispose of its copy, change the assignment or reset its review/fix budget

#### Scenario: Person chooses manual relaunch

- **WHEN** the person explicitly authorizes `crew relaunch <id> --agent ...`
- **THEN** existing manual relaunch semantics apply, historical refusal context remains retained and the new generation does not inherit the old worker's active escalation marker

#### Scenario: Provider cannot be identified

- **WHEN** the terminal diagnostic and saved launch cannot establish the provider
- **THEN** crew reports unknown rather than inventing a provider or consulting another candidate chain

### Requirement: Recovery authority remains bounded

Non-owner waits, --no-fallback and CREW_NO_FALLBACK=1 SHALL prevent context renewal and automatic refusal notices; passive refusal reporting SHALL remain allowed. Reported/completed workers SHALL not be renewed merely for high context usage. Permission or trust prompts SHALL never be answered automatically. Automatic takeover SHALL not merge, alter provider policies or reset review/fix budgets.

#### Scenario: Recovery is disabled

- **WHEN** a non-owner inspects an over-limit/refused worker or recovery is disabled
- **THEN** evidence may be displayed but no replacement or continuation is initiated
