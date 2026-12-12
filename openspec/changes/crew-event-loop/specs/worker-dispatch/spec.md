## ADDED Requirements

### Requirement: Provider refusals have distinct recovery

Crew SHALL distinguish provider policy/content refusals from transient provider/network errors. The owning wait SHALL hand refused work to an available saved candidate of a different proven provider in the same copy, without more than one continuation nudge. A task or project SHALL be able to prefer a provider order for this recovery. Exhausted or unknown alternatives SHALL require a person, not repeated retries.

#### Scenario: Provider refuses a review

- **WHEN** a reviewer's current stopped screen reports a provider content refusal such as `Codex error: This content was flagged for possible cybersecurity risk`
- **THEN** crew selects a different proven provider without applying the three-message network-error retry schedule, preserves the task and copy, and prints one task-qualified handover line on wait

#### Scenario: Preference is configured

- **WHEN** both task and project specify preferred refusal-provider orders
- **THEN** the task order takes precedence and ranks only candidates already permitted by the task's saved dispatch policy, skipping the refusing provider and unusable candidates

#### Scenario: Provider identity is uncertain

- **WHEN** another candidate differs only in harness, account or model but has the same provider, or its provider cannot be established
- **THEN** crew does not claim it is a different-provider handover and selects another proven alternative or asks for a person

#### Scenario: Refusal follows an earlier continuation

- **WHEN** a worker already received one continuation message and is then recognized as policy-refused
- **THEN** crew sends no further continuation, records the refusal distinctly, and hands over or escalates without looping through the same provider

#### Scenario: Refusal recovery retains policy context

- **WHEN** a different-provider candidate accepts a takeover
- **THEN** its brief contains the unchanged task, prior refusal reason, report and Git/PR state for independent evaluation, without concealing the refusal, rewriting the request to evade policy or weakening safety settings

#### Scenario: No allowed different provider remains

- **WHEN** all permitted different-provider candidates refuse, are unavailable, or no such candidate exists
- **THEN** wait reports needs-a-person with the attempted providers and reasons, keeps the copy and sends no repeated nudges

#### Scenario: Ordinary errors or permissions occur

- **WHEN** the worker has only a network error, quota/login stop, a genuine permission question or old refusal text above a currently working turn
- **THEN** existing error, quota, permission and working-screen safeguards apply rather than the refusal-specific handover

#### Scenario: Recovery is disabled or not owned

- **WHEN** a non-owner waits, or --no-fallback or CREW_NO_FALLBACK=1 disables recovery
- **THEN** refusal detection can be reported but does not launch a replacement or send a continuation

### Requirement: Context use can trigger a fresh-session takeover

Crew SHALL recognize worker status-line context usage above a configurable positive percentage, default 100. Only the owning wait with recovery enabled SHALL initiate takeover. Unknown or ambiguous usage SHALL not trigger replacement. A clean or fully committed copy SHALL permit a fresh session; uncommitted work SHALL permit takeover only when the worker is proven idle. Questions and permissions SHALL still require a person.

#### Scenario: Worker is over its context window with committed work

- **WHEN** wait observes a worker above the context limit and revalidates its clean source state and worker generation
- **THEN** crew replaces its session in the same copy without losing commits, including unpublished commits

#### Scenario: Busy worker has uncommitted work

- **WHEN** a worker above the context limit is working and has staged, unstaged or non-ignored untracked changes
- **THEN** crew defers takeover and exposes one reason line rather than killing it or launching a second writer

#### Scenario: Idle worker has uncommitted work

- **WHEN** a worker above the limit is proven idle with uncommitted changes
- **THEN** crew may replace its session while preserving every change and telling the new agent exactly what is uncommitted

#### Scenario: Context evidence is not trustworthy

- **WHEN** a screen lacks a recognized context status line, has ambiguous percentages or contains prose mentioning percentages
- **THEN** crew does not infer context exhaustion or replace the worker from that text

#### Scenario: Replacement cannot safely proceed

- **WHEN** Core, Git safety, session stop or dispatch evidence is unavailable, the generation changes, or the worker is blocked on permission
- **THEN** crew retains work and exposes the blocker without concurrent writers or an automatic answer to a person's prompt

#### Scenario: Recovery is disabled

- **WHEN** wait runs with --no-fallback or CREW_NO_FALLBACK=1, or is called by a non-owner
- **THEN** context observations do not initiate a replacement session

### Requirement: Context takeovers retain durable continuity

A context takeover SHALL supply the original brief, latest report, exact PR/head, local Git state and preserved dirty-file details in a durable takeover brief. It SHALL retain task identity, placement, terminal history and review/CI obligations. Fresh sessions SHALL use the saved dispatch policy, allowing the same available profile without exhausting the quota-fallback chain. Long or multiline prompts SHALL use safe spooling rather than command-line transport.

#### Scenario: Current profile remains usable

- **WHEN** a worker needs context renewal rather than quota or login fallback
- **THEN** a fresh session can use the same permitted profile, including a singleton chain, without borrowing another coordinator's policy

#### Scenario: Takeover brief is long

- **WHEN** the original brief, report or Git details contain long multiline text, Unicode, quotes or shell metacharacters
- **THEN** the complete takeover instructions reach the replacement without truncation or interpretation as shell syntax

#### Scenario: Takeover is visible

- **WHEN** a context takeover is pending, completed or blocked
- **THEN** plain status and wait expose one concise task-qualified line, and full JSON exposes additive usage/limit/handover facts without changing minimal fleet v1 or causing status to replace workers
