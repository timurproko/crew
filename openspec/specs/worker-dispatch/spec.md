# Worker dispatch

## Purpose

Record crew's existing agent selection and recovery contracts without prescribing a particular installed agent or optional tool.

## Requirements

### Requirement: Profiles select agent model and account

Crew SHALL select workers from configured project, role and default profile chains in that precedence, honoring explicit command-line choices. Quota floors SHALL move below-floor candidates behind normal and unknown candidates while preserving order within each group; unknown quota SHALL NOT count as exhausted quota.

#### Scenario: Project has its own role chain

- **WHEN** a worker is requested for a project with a configured chain for that role
- **THEN** crew uses that chain instead of the general role or default chain

#### Scenario: Quota cannot be read

- **WHEN** a candidate's quota is unknown
- **THEN** crew retains the candidate as uncertain rather than discarding it as exhausted

### Requirement: Recovery belongs to the coordinator

Crew SHALL allow the owning coordinator to recover stopped workers using the remaining saved candidates in the same copy. Permission or trust questions SHALL require a person rather than an automatic answer. Recovery messages and attempts SHALL be recorded without becoming coordinator follow-ups.

#### Scenario: Worker stops on a quota limit

- **WHEN** the owner waits for an unfinished worker stopped by a quota limit and a usable candidate remains
- **THEN** crew hands the existing work to that candidate in the same copy

#### Scenario: Worker asks permission

- **WHEN** a worker is blocked on a question or permission
- **THEN** crew reports that a person is needed without answering the prompt

### Requirement: Status is read-only

Crew SHALL expose task state, elapsed time, delivery stage and recorded recovery information without sending messages, handing over workers or returning copies during status inspection.

#### Scenario: Pending recovery is inspected

- **WHEN** a coordinator reads `crew status --json` for an idle unfinished task
- **THEN** crew returns the recorded state without nudging or replacing the worker

### Requirement: Coordinator identity is session scoped and refreshed

Crew SHALL record non-secret coordinator identity and its readable identity source at start, bind detection to the home's owner terminal, and re-read current identity before building a new chain. Fresh API-verified switcher identity SHALL outrank launch hints and cached config identity. Unavailable, stale, transitioning or ambiguous identity SHALL be unknown, not guessed from saved logins or the caller's unrelated session.

#### Scenario: Account picker changes the coordinator login

- **WHEN** the owner switches accounts and fresh session metadata confirms the new account
- **THEN** the next new selection uses that account without requiring another crew start

#### Scenario: Launch hint and config record are stale

- **WHEN** fresh API-verified owner metadata identifies a different account than the launch environment or session config
- **THEN** selection uses the verified account rather than either stale hint

#### Scenario: Inspection comes from another terminal

- **WHEN** another session runs crew agents for an owned home
- **THEN** identity comes from the owner's session, never the inspecting session's environment

#### Scenario: Identity cannot safely be established

- **WHEN** the owner has no usable identity report, is switching, or is known to be a non-Claude coordinator
- **THEN** crew uses the existing global policy and gives one concise explanation, including an unknown-account explanation when appropriate

### Requirement: Coordinator sections own their entire dispatch policy

Crew SHALL accept an optional `coordinators` map keyed by case-insensitive account email. A matching section SHALL supply its own required nonempty default chain and optional roles, projects and rules. Resolution SHALL choose project role, project default, section role, then section default, without borrowing a global list. Unmatched accounts and configs without this map SHALL retain existing global resolution.

#### Scenario: Requested business account policy

- **WHEN** the coordinator account is tymur.prokopiev@ameria.com and its section has only Claude Code claude-opus-5-5 as aicoder-de13@ameria.com
- **THEN** scout, ship, review and fix use exactly that profile unless the section or explicit flags select another list

#### Scenario: Requested personal account policy

- **WHEN** the coordinator account is masha.shmakova@gmail.com and its section has only a1 openai-codex/gpt-6.1-sol
- **THEN** that profile is the entire chain, regardless of saved Claude accounts or the global default

#### Scenario: Case-insensitive exact match

- **WHEN** a detected email differs only in letter case from a section key
- **THEN** crew selects that section without prefix matching or account guessing

#### Scenario: Missing section role does not escape to the global role

- **WHEN** a matching section omits review or fix while the global config defines those roles
- **THEN** those roles resolve to that section's default instead of the global role or default

#### Scenario: Project precedence stays inside the section

- **WHEN** a matching section contains a project default and a general role list
- **THEN** its project default wins, and a project role list wins over both if present

#### Scenario: Other account or old config

- **WHEN** the detected email has no matching section or the config has no coordinators key
- **THEN** existing global project, role, default, rule and account-expansion behavior remains unchanged

### Requirement: Coordinator-scoped chains have no implicit fallback profiles

Each configured profile in a selected coordinator section SHALL contribute one candidate, with no saved-Claude-account expansion or appended global candidates. Explicit selection flags SHALL retain their existing precedence and transformation semantics on top of that base chain. Saved task chains SHALL remain the recovery authority; a coordinator account change SHALL NOT silently widen or replace an existing task's candidates.

#### Scenario: Singleton Claude profile without an account

- **WHEN** a selected coordinator section contains one Claude profile without an account
- **THEN** it remains one launch-default candidate rather than expanding to every saved login

#### Scenario: Explicit choice is placed first

- **WHEN** a command names agent, model, effort or account over a coordinator section
- **THEN** the existing clean-profile or first-profile-adjustment semantics apply, followed only by the selected base chain and existing deduplication

#### Scenario: Explicit rule and no fallback

- **WHEN** a command selects a rule or no-fallback over a coordinator section
- **THEN** the rule comes from that section and no-fallback retains its existing first-profile behavior before any expansion of an explicitly named choice

#### Scenario: Singleton worker loses quota or crashes

- **WHEN** a task's only candidate stops on quota/login loss or meets the existing crashed-agent detection conditions
- **THEN** crew reports that nobody can take the work with the stop reason and lack of another candidate, without inventing another login or borrowing the global chain

#### Scenario: Relaunch has no untried candidate

- **WHEN** relaunch without selection flags is requested for a task whose singleton has already been tried
- **THEN** crew refuses replacement with the existing nobody-can-take-this-work diagnostic and reason, preserving the working copy

#### Scenario: Coordinator changes after task launch

- **WHEN** the coordinator switches accounts after a task saved its candidates
- **THEN** automatic handover and unflagged relaunch use that saved chain; relaunch with selection flags rebuilds from the currently selected section as before

### Requirement: Dispatch inspection explains coordinator selection

Crew agents SHALL display the detected owner account or unknown/non-Claude state, identity source or reason, selected section and final list source. Its JSON SHALL carry equivalent structured data without contaminating stdout with prose. Unknown identity SHALL produce a single concise diagnostic on human-facing selection commands and a structured reason in JSON.

#### Scenario: Matching account is inspected

- **WHEN** crew agents is called with a matching coordinator account, role and project
- **THEN** human output and JSON identify that account, the matching section and the role/project/default list actually used

#### Scenario: Unknown identity is inspected as JSON

- **WHEN** crew agents --json cannot determine the owner account
- **THEN** stdout remains valid JSON with null account, unknown status, a nonempty reason and the global policy source

### Requirement: Invalid coordinator sections are refused

Crew SHALL validate the entire new map before selection and refuse malformed sections with the config path and offending key. Invalid maps, email keys, case-colliding keys, section shapes, nested maps, profiles, roles, rules and quota flags SHALL NOT be ignored or interpreted as a global fallback. Legacy config validation outside the new map SHALL retain compatibility.

#### Scenario: Unselected section is malformed

- **WHEN** any coordinator section is malformed even though another account would be selected
- **THEN** selection refuses with a diagnostic naming that section instead of silently using a valid or global chain

#### Scenario: Empty or missing default

- **WHEN** a coordinator section has no usable nonempty default chain
- **THEN** crew refuses the section instead of substituting a built-in or global candidate

#### Scenario: Case-colliding keys

- **WHEN** two keys normalize to the same account email
- **THEN** crew refuses the ambiguous map with a clear message

### Requirement: Claude workers run in auto permission mode

Crew SHALL start every Claude worker, for scout, ship, review and fix and on hand-over and relaunch, with `--permission-mode auto` and the same `--allowedTools` list as before. When the installed Claude Code or the account cannot start in auto mode, crew SHALL start the worker in `acceptEdits` instead and SHALL say so in the worker's start line. Crew SHALL never fall back to `bypassPermissions` or `dontAsk`. A1 and Pi launches SHALL be unchanged.

#### Scenario: Claude worker starts

- **WHEN** crew starts a Claude worker for any role
- **THEN** its command carries `--permission-mode auto` followed by the unchanged `--allowedTools` list

#### Scenario: Hand-over to another Claude candidate

- **WHEN** a Claude worker stops on a limit and the task is handed to the next Claude candidate, or is relaunched
- **THEN** the new worker also starts in auto mode

#### Scenario: Installed Claude Code has no auto mode

- **WHEN** Claude Code refuses `--permission-mode auto`
- **THEN** the worker starts in `acceptEdits` and the start line names the fallback and its reason

#### Scenario: Account refuses auto mode at start

- **WHEN** the worker's Claude Code exits with an error right after starting in auto mode
- **THEN** it is started once more in `acceptEdits` with a notice, rather than left dead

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

### Requirement: Worker levels preserve existing selection semantics

Crew spawn and agents SHALL accept Normal, Creative work, Hard and Simple as explicit levels. Normal SHALL retain existing dispatch precedence and Creative work SHALL refer to the first numbered rule of the selected coordinator policy. Hard and Simple SHALL use scoped Normal when no applicable list is configured. Named levels SHALL NOT renumber rules or infer a choice from task prose.

#### Scenario: An existing policy is converted

- **WHEN** the same dispatch is used before and after explicit conversion, with the same role, project, owner identity, overrides and quota evidence
- **THEN** existing flags and unflagged selection produce the same sources, candidates, account expansion, quota ordering and first choice

#### Scenario: No Hard or Simple list applies

- **WHEN** a caller names Hard or Simple and the selected policy provides no applicable nonempty list for it
- **THEN** Crew uses the same Normal chain that would have been chosen without a level

#### Scenario: Creative work is requested

- **WHEN** a caller requests Creative work
- **THEN** Crew uses the same list as rule 1 in the selected policy, including refusal if that rule does not exist

#### Scenario: Configured level is exhausted

- **WHEN** a nonempty selected level has no usable candidate
- **THEN** Crew refuses rather than substituting Normal or borrowing from another coordinator policy

#### Scenario: An explicit selector resolves to one candidate

- **WHEN** a launch with `--level` or `--pick` resolves to one candidate
- **THEN** Crew checks it and refuses known unavailability before admission; legacy launches without either flag retain their singleton shortcut

### Requirement: On demand requires an explicit pick

Crew SHALL use an On demand worker row only when a caller picks it by its one-based position in the applicable On demand list. A pick SHALL NOT include other On demand rows or a Normal fallback. Worker base selectors SHALL be mutually exclusive.

#### Scenario: A caller picks a row

- **WHEN** a caller names an existing On demand row with `--pick`
- **THEN** only that configured row is used as the base, with existing explicit profile override and account semantics

#### Scenario: No pick or an invalid pick is supplied

- **WHEN** no row is picked, the index is missing or out of range, or multiple base selectors are supplied
- **THEN** Crew never draws from On demand implicitly and refuses invalid or conflicting inputs before admission

### Requirement: Saved worker quota measurement stays frozen

Crew SHALL save the effective shared-quota preference for each new worker chain, including global chains. Recovery SHALL use the saved preference without consulting current dispatch when the saved chain and preference exist. Explicit reselection SHALL rebuild both from current configuration.

#### Scenario: Global dispatch is edited during a task

- **WHEN** a task has a saved global chain and quota preference and the dispatch file changes or becomes unreadable
- **THEN** saved-chain handover, unflagged relaunch and context renewal still use the recorded chain or profile and measurement preference

#### Scenario: A historical task lacks a quota snapshot

- **WHEN** a legacy record has saved candidates but lacks the measurement preference
- **THEN** recovery retains those candidates and uses the existing command-specific quota default for that record, rather than fabricating a historical choice

### Requirement: Coordinator launch policy is separate and passive

Crew SHALL store and resolve optional home-wide `coordinatorLaunch` settings independently of worker dispatch. Unset settings SHALL preserve today's launcher. A configured policy SHALL resolve a preferred choice or the approved list order, plus optional effort. A managed Claude launch SHALL require an exact saved account. Resolution SHALL NOT start, switch, resume, authenticate or probe a coordinator session.

#### Scenario: Preferred choice and ordered backups

- **WHEN** the person pins a coordinator choice and supplies an approved order
- **THEN** the preferred choice comes first and remaining choices stay in order after deduplication; Auto effort yields no override

#### Scenario: Claude login Auto

- **WHEN** the preferred Claude model uses account Auto and backups are configured
- **THEN** Crew shows the saved Auto row as skipped with `Pick a Claude account for the coordinator` and considers the approved backups in order without recombining their accounts and models

#### Scenario: Claude login Auto without backups

- **WHEN** the preferred Claude model uses account Auto and no backups are configured
- **THEN** Crew shows the saved row, asks for an exact Claude account and does not launch

#### Scenario: Legacy home is converted

- **WHEN** a legacy dispatch file is converted
- **THEN** Crew does not create launch preferences or backups from worker profiles, saved logins or environment hints

### Requirement: Versioned model policy conversion is explicit and reversible

Crew SHALL read legacy dispatch without writing it. Apply and restore SHALL use a home-local lock and expected source revision, validate before publication, retain a private byte-exact backup, atomically replace the file and verify the result. Unrecognized versions, ambiguous input and stale revisions SHALL refuse without overwriting current bytes.

#### Scenario: A valid legacy file is converted

- **WHEN** explicit Apply names the current revision of a convertible file
- **THEN** version 1 retains the original policy and unknown metadata, starts Hard, Simple and On demand empty, and preserves the byte-exact source for restore

#### Scenario: Another writer or an ambiguous file is found

- **WHEN** the file changed after preview or contains unsupported versions, duplicate keys, conflicting reserved fields or invalid known fields in any scope
- **THEN** the mutation refuses with a clear location or revision reason without exposing account configuration contents

#### Scenario: A reserved key is misplaced

- **WHEN** conversion or a direct v1 read finds a reserved setting outside its defined scope
- **THEN** Crew refuses with the field path and does not drop unrelated metadata; ordinary unversioned reads keep their legacy behavior

#### Scenario: Restore is requested or verification fails

- **WHEN** the person restores a verified backup, or verification fails after replacement
- **THEN** the previous bytes can be reinstated by guarded atomic replacement without overwriting a newer edit, and uncertain state leaves recoverable private backup bytes

### Requirement: Model policy has a private versioned local contract

Crew SHALL advertise contract v1 without opening a home and expose a bounded JSON policy view and typed preview, apply and restore for an explicit existing absolute home. Mutations SHALL reuse policy validation, the expected byte revision, writer lock and private backup and restore. Account selectors SHALL be opaque and local; login display text SHALL be confined to account-display fields.

#### Scenario: Settings edits a legacy list

- **WHEN** a local client previews and applies typed edits with the current revision
- **THEN** the same validation governs both operations, and applying changes only the requested policy and necessary version metadata while preserving unrelated settings

#### Scenario: An identifier looks like a saved login

- **WHEN** a custom model ID contains a known login, even without a separator, or an exact curated public pair coincidentally matches a selector
- **THEN** Crew masks and refuses the custom identifier but preserves the public pair

#### Scenario: Revision changes after preview

- **WHEN** another writer changes the policy before apply or restore
- **THEN** Crew refuses with a stable stale-revision code without replacing the file or printing private contents

#### Scenario: A client restores a private backup

- **WHEN** restore supplies a verified home-local backup and the current expected revision
- **THEN** Crew restores the original bytes and protects the displaced bytes through the same transaction

### Requirement: Model catalog is passive and retains saved choices

Crew SHALL list bounded, sourced and dated harness, provider, model and login observations. Passive catalog reads SHALL NOT renew credentials or call paid models. Refresh SHALL be explicit and bounded, and unavailable evidence SHALL stay unknown without erasing saved choices or implying entitlement.

#### Scenario: Catalog refresh fails or loses a model

- **WHEN** discovery is unavailable or a saved model is no longer returned
- **THEN** the saved choice remains visible with distinct provenance and availability evidence or explicit unknown

### Requirement: Coordinator inspection distinguishes live evidence from next-start choices

Crew SHALL report only verified current owner identity and launch facts as known. Next-start planning SHALL explain skipped choices without contacting a paid model or renewing credentials. Managed plan and launch SHALL use the saved choices, not the current coordinator's account or session evidence.

#### Scenario: Core evidence is stale or conflicting

- **WHEN** an inspector cannot prove the identity, model or effort of the running coordinator
- **THEN** the unproven fields are unknown and saved preferences are shown separately

#### Scenario: A preferred choice cannot start

- **WHEN** a saved row is ineligible, including a legacy Claude account Auto row or a known exhausted choice
- **THEN** the plan shows why, selects the first eligible approved backup in order if one exists, and does not infer a login; unknown quota alone is not a blocker

### Requirement: Interactive coordinator launch is explicit and guarded

Crew SHALL require explicit new or exact resume intent, recheck owner and expected policy revision at launch admission, and use fixed interactive harness arguments for managed choices. Unconfigured homes SHALL retain their legacy route. Crew SHALL NOT automatically restart, switch, resume or change an existing coordinator or its workers.

#### Scenario: The home is already owned or the revision is stale

- **WHEN** another live coordinator owns the home, ownership cannot be resolved safely, or the policy revision or exact planned choice no longer matches
- **THEN** the managed launcher starts nothing, not even a backup

#### Scenario: An exact session cannot be proven resumable

- **WHEN** the requested session cannot be bound to the same compatible harness, login and local session store
- **THEN** Crew refuses without trying the latest session, another account or a new conversation

### Requirement: Coordinator harnesses extend beyond worker agents

Crew SHALL accept Codex CLI, OpenCode and GitHub Copilot CLI as coordinator harnesses without offering them as worker agents. Their models and verdicts SHALL be listed in catalog fields separate from the worker-usable ones.

#### Scenario: A client reads the catalog

- **WHEN** a client reads the catalog with the three CLIs installed
- **THEN** they appear in the coordinator fields and the existing harness and model fields are unchanged

#### Scenario: A worker names a coordinator-only CLI

- **WHEN** a worker list or spawn names one of these CLIs
- **THEN** Crew refuses it

### Requirement: New coordinator choices are judged before they are saved

For Codex CLI, OpenCode and Copilot CLI, Crew SHALL offer every model the CLI itself lists, and exclude a choice only when the CLI is missing or signed out, does not list the model or cannot take the effort. Preview and apply SHALL refuse a new such choice, and plan and launch SHALL skip it, with the reason.

#### Scenario: A profile cannot run the model

- **WHEN** a client applies a model and new harness pair that is not supported
- **THEN** nothing is saved and the refusal names the reason

#### Scenario: A saved login stops working

- **WHEN** plan finds the saved CLI signed out
- **THEN** that choice is skipped and only the saved backups are considered in order

#### Scenario: A CLI reports a model Crew has never seen

- **WHEN** a refreshed list includes it
- **THEN** it can be chosen and started on that CLI

### Requirement: New coordinator starts stay attached to the launch terminal

Crew SHALL start these CLIs interactively with the chosen provider and model, without a shared background server, and SHALL NOT add approval, sandbox or trust flags.

#### Scenario: A Codex or OpenCode coordinator starts

- **WHEN** a supported choice is launched
- **THEN** the CLI runs its commands from a private process that has this terminal's identity
