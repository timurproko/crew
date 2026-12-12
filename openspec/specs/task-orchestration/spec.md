# Task orchestration

## Purpose

Record crew's existing home ownership, isolated worker lifecycle and safe copy return contracts.

## Requirements

### Requirement: One coordinator owns a home

Crew SHALL permit only one live coordinator to control work in a home, including spawning, stopping, finishing and mutating its backlog. Safe project registration, the explicit local worker-space setter and the guarded project kind-only setter SHALL NOT require ownership. An unavailable Core answer SHALL NOT authorize takeover of an existing owner. Ownership refusals SHALL identify the crew home and controlling terminal rather than imply a project folder is busy.

#### Scenario: Another coordinator is live

- **WHEN** another session starts a home whose owner terminal is live
- **THEN** crew refuses ownership and permits read-only inspection, safe project registration, the explicit local worker-space-only setter and the guarded project kind-only setter

#### Scenario: Owner cannot be checked

- **WHEN** Core cannot establish whether the recorded owner is alive
- **THEN** crew retains the recorded owner rather than treating uncertainty as death

#### Scenario: Settings registration does not grant orchestration rights

- **WHEN** a process without the owner's terminal registers a project and tries to spawn, stop or finish work
- **THEN** registration is allowed but work control is refused with a message identifying the crew home and its owner

#### Scenario: Local worker-space permission does not grant orchestration rights

- **WHEN** a non-terminal process successfully sets worker-space through the explicit local interface and then tries to spawn, stop, finish or release the home
- **THEN** those operations retain their existing ownership refusals and the owner remains unchanged

#### Scenario: Kind-only permission does not grant orchestration rights

- **WHEN** a non-owner changes an existing project's kind and then tries to control work or release the home
- **THEN** those operations retain their ownership refusals because they affect live work, and project add/remove retain their separate existing safeguards

### Requirement: Workers have isolated tasks and written reports

Crew SHALL launch each worker in its own working copy and Core terminal with a task brief and report path. A worker SHALL report completion with `crew done` from its own terminal.

#### Scenario: Worker completes a scout

- **WHEN** a scout writes its report and runs `crew done` for its task
- **THEN** crew records the report and makes it available to the coordinator without changing the project checkout

### Requirement: Copy return preserves unsafe or unproven work

Crew SHALL refuse unsafe non-forced ship closure and postpone return for foreign terminals, incomplete non-scratch inspection or protected work changed since its snapshot. Only a verified merged/closed task PR with no unpushed commits, tracked changes or non-ignored untracked files SHALL permit ignored scratch disposal without force. Crew SHALL retain branches not proved merged and preserve busy-worker, Git-operation and history protections.

#### Scenario: Another terminal holds a finished copy

- **WHEN** a task finishes but a terminal crew did not start is still in its copy
- **THEN** crew closes the task while recording that its copy remains to be returned, without closing that terminal even with force

#### Scenario: Ship branch has not been proved merged

- **WHEN** a ship task finishes without proof that its branch was merged
- **THEN** crew preserves that branch and its commits, including when a closed but unmerged PR permits ignored scratch disposal

#### Scenario: Verified merged PR has only ignored scratch

- **WHEN** the task's exact PR is proved merged, all local commits are published and the copy has only Git-ignored untracked leftovers
- **THEN** non-forced finish removes those leftovers and returns the copy, including ignored KEEP markers, pictures, unreadable sockets and nested ignored repositories

#### Scenario: Verified closed PR has only ignored scratch

- **WHEN** the task's exact PR is proved closed without merging, all local commits are published and the copy has only Git-ignored untracked leftovers
- **THEN** non-forced finish removes the scratch and returns the copy while retaining the unmerged branch

#### Scenario: Commit or file work remains protected

- **WHEN** a ship copy has unpushed commits, staged or unstaged tracked modifications, or non-ignored untracked files even though its PR merged or closed
- **THEN** non-forced finish refuses before stopping any worker and leaves that work intact

#### Scenario: PR closure cannot authorize the exception

- **WHEN** the PR is open, missing, unreadable, ambiguous, from another repository or branch, or does not cover the current local head
- **THEN** ignored scratch gains no automatic-discard exemption and existing KEEP, incomplete-inspection and explicit-force protections remain

#### Scenario: Protected work appears while workers leave or return waits

- **WHEN** tracked modifications, non-ignored files, unpublished commits, unsafe history or a protected Git operation appears before copy return
- **THEN** crew keeps the copy with an explanation, including after an earlier forced finish

#### Scenario: Only ignored scratch changes after eligible finish

- **WHEN** a verified closed-PR task waits to return and only its ignored scratch changes
- **THEN** those scratch changes alone do not require force, but crew rechecks protected work and terminal holders before disposal

#### Scenario: Core or a worker cannot confirm a safe stop

- **WHEN** Core cannot establish terminal ownership or removal, or a task-owned worker is busy without force
- **THEN** crew does not return the copy or treat the uncertainty as permission to close a foreign terminal

### Requirement: Project registration is atomic across sessions

Crew SHALL allow any local session to add or remove registrations without taking home ownership. Concurrent registration changes SHALL preserve unrelated entries and registry metadata and expose only complete registry snapshots. The owning coordinator SHALL see successful changes on its next command without restarting its agent.

#### Scenario: Settings registers while a coordinator owns the home

- **WHEN** a settings process with no terminal adds a valid project while another terminal owns the home
- **THEN** the entry is persisted without changing the owner and the existing coordinator can select it on its next spawn

#### Scenario: Concurrent edits keep both results

- **WHEN** the owner and another process register different projects concurrently
- **THEN** both entries and existing registry metadata remain after both commands succeed

#### Scenario: Concurrent removal and addition preserve unrelated entries

- **WHEN** one process removes an unused project while another adds a different project
- **THEN** both successful changes remain and no stale registry snapshot restores the removed entry

#### Scenario: A registration transaction cannot proceed safely

- **WHEN** the registry is invalid or its transaction lock cannot be acquired within a bounded wait
- **THEN** crew refuses with a specific diagnostic identifying the crew home, leaves the registry unchanged and does not steal ownership

### Requirement: Registration changes preserve task cleanup references

Crew SHALL refuse removal or path replacement while a project has unfinished tasks or closed tasks with working copies still to return. Changing a registered path SHALL require explicit replacement consent. Task admission and registration changes SHALL have an ordering that prevents work starting against a removed or replaced registration.

#### Scenario: Another session removes a project used by work

- **WHEN** a non-owner removes a project with an unfinished task or a closed task awaiting copy return
- **THEN** crew identifies the blocking tasks and keeps the registration unchanged

#### Scenario: Another session replaces a path

- **WHEN** a non-owner registers a different repository under an existing project name
- **THEN** crew requires explicit replacement consent and refuses even with consent while unfinished tasks or waiting copies reference that project

#### Scenario: Removal races a spawn

- **WHEN** removal or path replacement races the owner's admission of a task for that project
- **THEN** either task admission wins and blocks the registration change, or the registration change wins and admission uses the current registration or refuses before creating a copy or terminal

#### Scenario: Task references cannot be checked

- **WHEN** removal or path replacement cannot safely determine which tasks still need the registration
- **THEN** crew preserves the registration and explains why the safety check could not complete

### Requirement: Dotted project names preserve their identity

Crew SHALL accept project names of 1 to 40 lowercase ASCII letters, digits, dashes and dots, starting with a letter, a digit or one dot followed by one, excluding consecutive dots and a trailing dot. Project names SHALL remain distinct from task IDs. Registry operations, project selection, dispatch, backlog forwarding and status SHALL preserve the exact project name; working-copy allocation and task-based branch names SHALL remain valid for dotted projects.

#### Scenario: A dotted project completes the normal workflow

- **WHEN** a project named `agentnumberone.dev` is registered and selected by an owner for scout or ship work
- **THEN** registry listing, dispatch and status retain that exact name, backlog commands forward it unchanged, and plain or delivery-managed copies and ship branches are created without project-name normalization or Git errors

#### Scenario: A leading-dot project keeps its name

- **WHEN** a project named `.xrbuild` is registered next to a project named `xrbuild` and an owner spawns ship work with `--project .xrbuild`
- **THEN** registry listing, the task record and removal use the exact name `.xrbuild`, the two projects stay distinct, and the task's branch is built from the task ID without the project name

#### Scenario: A dotted repository uses a pool slot

- **WHEN** the owner spawns work in a dotted project folder and delivery allocates a pooled working copy
- **THEN** crew invokes delivery in the correct repository and records the returned pool path without rewriting the project name or guessing a pool folder

#### Scenario: An invalid project name is supplied

- **WHEN** an explicit project name is empty, too long (a leading dot counts toward the 40 characters), starts incorrectly (including a dot followed by anything other than a lowercase letter or digit), contains unsupported characters, has consecutive dots or ends in a dot
- **THEN** crew refuses with the supplied name and a specific explanation of the violated naming rule rather than bare usage text

#### Scenario: Dotted project selection does not relax task IDs

- **WHEN** a caller supplies a dotted project name with a valid task ID
- **THEN** crew accepts project selection without changing the existing task-ID constraints or task-based branch naming

### Requirement: PR discovery is an explicit versioned status mode

Crew SHALL offer `status --json --discover-prs` with top-level `prDiscovery.version: 1` and per-task `prDiscovery` containing `status`, `url`, `source` and `reason`. Status SHALL be `known`, `none` or `unavailable`; known results SHALL contain a canonical GitHub PR URL. Existing `tasks[].pr` SHALL remain the stored value. Ordinary status forms SHALL retain their output contract and perform no GitHub or remote Git reads.

#### Scenario: Existing status consumer

- **WHEN** a caller uses plain `crew status` or `crew status --json`
- **THEN** no discovery fields or remote reads are added

#### Scenario: Supported discovery consumer

- **WHEN** a caller uses `crew status --json --discover-prs`
- **THEN** the response advertises version 1 and contains a discovery result for each returned task

#### Scenario: JSON flag is absent

- **WHEN** a caller supplies `--discover-prs` without `--json`
- **THEN** crew refuses usage without starting discovery

### Requirement: Discovery identifies only the task's exact PR

For an unrecorded ship PR, Crew SHALL verify the task's recorded worktree, branch and project repository before querying that project's GitHub origin for the exact head branch. It SHALL accept only an unambiguous matching PR from that head repository. It SHALL NOT infer identity from reports, transcripts, other tasks or a fallback branch. Workflow, gate and plain delivery SHALL use the same discovery rules.

#### Scenario: Draft exists before any report

- **WHEN** an unreported ship task has one draft PR for its verified branch on its project's origin
- **THEN** discovery returns known with that canonical URL and source github while its stored pr stays null

#### Scenario: Successful lookup finds no PR

- **WHEN** an exact repository and branch lookup succeeds with no matching PR
- **THEN** discovery returns none with null url and source

#### Scenario: Another branch or fork matches loosely

- **WHEN** a response refers to another branch or head repository, or more than one PR matches
- **THEN** discovery returns unavailable rather than choosing or guessing a PR

#### Scenario: Copy or branch cannot establish identity

- **WHEN** the copy is missing, detached, reused, belongs to another project, or differs from the recorded branch
- **THEN** discovery returns unavailable and does not substitute the project checkout or another task's branch

#### Scenario: Task already has a PR

- **WHEN** a task has a valid recorded GitHub PR URL outside eligible fleet closed-PR verification
- **THEN** discovery returns its canonical URL as known with source recorded and makes no remote request for that task

### Requirement: Discovery is bounded and read-only for every caller

Crew SHALL allow non-owner discovery without changing ownership, reports, delivery authority or Git state; only separate verified PR facts may be saved, with best-effort URL publication to the task's recorded terminal. GitHub reads SHALL be serial, bounded in size, limited to two seconds each and ten seconds total, without retries. Failures SHALL return per-task unavailable reasons without failing valid status requests. Non-ships without recorded PRs SHALL return none without remote reads.

#### Scenario: Non-owner inspects an active home

- **WHEN** a non-owner session requests discovery while the coordinator is live
- **THEN** it receives results without claiming ownership, setting authoritative task.pr, changing stages, or landing tasks; only verified observation facts can be saved and their URL published as terminal metadata

#### Scenario: GitHub is unavailable or unsupported

- **WHEN** a task's origin is not GitHub, credentials or tools are missing, a response is malformed, or a subprocess times out
- **THEN** its result is unavailable with a nonempty reason and status continues for the other tasks within the shared budget

#### Scenario: Budget expires with tasks remaining

- **WHEN** the shared discovery budget is exhausted
- **THEN** unqueried eligible tasks return unavailable with reason budget-exhausted and no further GitHub subprocess starts

#### Scenario: Local state remains authoritative

- **WHEN** discovery returns a PR before a worker reports
- **THEN** only separate observation facts and terminal PR metadata may be updated and subsequent done and land commands retain their existing report, stage and delivery checks

### Requirement: Saved review starts swap advisory activity labels

After saving a launched reviewer, crew SHALL best-effort add the current `under-review` name to its implementation PR and remove assigned current and historical names of both other managed roles and historical activity names. All delivery kinds SHALL use these hooks. Crew SHALL skip Plan reports and plain branches without a PR. Label writes SHALL NOT gate review. Start writes SHALL stop once the reviewer is no longer working.

#### Scenario: A new review replaces an earlier verdict

- **WHEN** crew successfully launches and saves a reviewer whose parent has an implementation PR carrying either other managed role
- **THEN** crew attempts each relevant current or historical removal once and adds the current activity name once, preserving unrelated labels

#### Scenario: A branch has no implementation PR

- **WHEN** a plain branch has no PR at review time or the parent report is a Plan
- **THEN** a permitted review proceeds without label changes

#### Scenario: Old activity and verdict names are still assigned

- **WHEN** the PR carries historical managed assignments during a new review start
- **THEN** crew attempts removal of those assignments and adds only the current activity name

#### Scenario: Completion overtakes a start lookup

- **WHEN** the reviewer is no longer working before a start mutation
- **THEN** the remaining start writes are skipped without overwriting the completed verdict

### Requirement: Saved review verdicts swap advisory result labels

After saving an exact first-line verdict, crew SHALL immediately select Approved for APPROVE covering the current head or Build for CHANGES NEEDED, using stable manifest roles. New non-covered commits SHALL select Build while preserving earlier approval evidence. Unverifiable approval SHALL NOT be presented as a negative verdict. CI SHALL NOT delay Approved. Missing or malformed verdicts SHALL cause no label change.

#### Scenario: Reviewer approves

- **WHEN** a reviewer reports APPROVE covering the current head through crew done while CI is pending
- **THEN** completion is saved first and crew immediately attempts activity/opposite-role cleanup and the current approved name

#### Scenario: Reviewer requests changes

- **WHEN** a reviewer reports CHANGES NEEDED through crew done
- **THEN** completion is saved first and crew attempts cleanup and the current Build-role name without discarding earlier approved-head evidence

#### Scenario: Report is malformed or missing

- **WHEN** a report lacks either exact first-line verdict or ordinary done validation refuses a missing report
- **THEN** no label operation occurs and the ordinary command outcome is unchanged

#### Scenario: Legacy assignments remain when a verdict arrives

- **WHEN** a valid verdict arrives on a PR carrying historical names from the manifest
- **THEN** crew attempts each relevant legacy removal once and never adds a historical name

#### Scenario: Bot-only head advancement is still approved

- **WHEN** an APPROVE is followed only by covered delivery commits
- **THEN** crew selects Approved without reporting that the task needs rework or waiting for CI

#### Scenario: Non-covered work needs delta review

- **WHEN** a relevant verdict or publication command observes non-covered commits after an approval
- **THEN** it selects the Build role, retains the prior APPROVE and says another review is needed rather than recording CHANGES NEEDED

### Requirement: Review label swaps remain advisory and definition preserving

Crew SHALL use signed-in gh credentials and existing shared label definitions only. Each mutation SHALL be attempted at most once per hook. Any failure SHALL produce one warning line per hook without changing review/done state or exit code. Explicit case-insensitive DELIVERY_LABELS_ENABLED=false, without trimming, or unreadable variables SHALL prevent writes. Swaps SHALL NOT replace unrelated assignments or create definitions.

#### Scenario: Verdict definition is missing

- **WHEN** an activity label is assigned but the selected current verdict definition is absent
- **THEN** crew still attempts current and historical assignment cleanup, skips the verdict addition with one warning, and accepts completion normally without falling back to an old name

#### Scenario: Repository opts out or variable access fails

- **WHEN** the repository variable is false in any letter case or variables cannot be read
- **THEN** the hook warns once without label writes, manifest reads or changes to the ordinary review/done outcome

#### Scenario: Mutations fail

- **WHEN** one or more requests fail due to permission, network or definition errors
- **THEN** the command retains its saved task outcome, prints one warning line and does not retry

#### Scenario: Activity definition is not yet synchronized

- **WHEN** the manifest's current activity definition is missing in the consuming repository but its historical definition exists
- **THEN** crew clears relevant assigned legacy labels, skips activity addition with one warning, and never adds the historical activity name

### Requirement: Minimal review labels have explicit lifecycle limitations

Crew SHALL retain Build, Review and Approved roles without a new approval-waiting-for-CI label. Automatic review SHALL use the existing advisory lifecycle hooks; manual-mode reported wait and status SHALL not signal labels. No background label sweep, lease or pending-label protocol SHALL be added. Abandoned reviews SHALL retain last-local-reviewer restoration safeguards. Closed/merged PRs SHALL receive no new role assignments.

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

### Requirement: Review label names resolve by stable manifest key

Each eligible hook SHALL read `labels/base.json` once through signed-in GitHub API access from the source repository's default branch, with a two-second timeout and no retries or disk cache. `CREW_REVIEW_LABELS_REPO` SHALL select the source, defaulting to `timurproko/MyWorkflows`. Crew SHALL resolve `name` and optional `previousNames` by keys `under-review`, `review-approved` and `review-changes-needed` in the version-1 `labels` object.

#### Scenario: Shared names change without a crew release

- **WHEN** a valid manifest supplies renamed labels and historical names for the three stable keys
- **THEN** that hook uses the supplied names and aliases rather than hard-coded display names, making one manifest request after opt-out checks

#### Scenario: Source repository is configured

- **WHEN** `CREW_REVIEW_LABELS_REPO` names another owner/repository
- **THEN** crew reads its default-branch manifest instead of assuming every project uses timurproko/MyWorkflows

#### Scenario: Manifest cannot be used

- **WHEN** the manifest request fails, times out, or returns invalid content or missing required keys
- **THEN** crew uses built-in `🤖 Review`, `🤖 Approved` and `🤖 Rework`, with `🤖 Under review` and `🤖 Changes needed` as historical aliases, and includes the fallback diagnostic in its single warning line

#### Scenario: Older manifest omits aliases

- **WHEN** an otherwise valid version-1 manifest lacks `previousNames` on a key
- **THEN** crew treats that key's historical list as empty

### Requirement: Fleet status has a minimal versioned shape

Crew SHALL offer `status --json --view fleet` with exactly home, owner, tasks, prDiscovery and view at the root. The view SHALL be `{name: "fleet", version: 1}` and root prDiscovery SHALL be `{version: 1}`. Non-null owner SHALL contain only terminal and live. Every task SHALL contain only id, state, project, terminal, pr and prDiscovery; pr SHALL remain the recorded value or null. Discovery results SHALL retain the four-field version-1 shape.

#### Scenario: Fleet output contains only consumer fields

- **WHEN** a caller requests fleet status with or without --discover-prs
- **THEN** the response has the exact specified fields and markers, without launch, standby, fallback, core, recovery, errors, elapsed, copy-return or owner.mine details

#### Scenario: Fleet without discovery uses saved facts

- **WHEN** fleet status is requested without --discover-prs
- **THEN** no GitHub or remote Git reads occur, recorded or saved discovered links produce known results, non-ships without links produce none, and unobserved ships produce unavailable with reason not-requested

### Requirement: Fleet history follows PR lifetime rather than task age

Fleet status SHALL include every non-closed task. Closed tasks SHALL require a recorded or verified discovered PR and SHALL expire only when it is authoritatively NOT_FOUND, or known merged/closed more than 24 hours after GitHub's mergedAt/closedAt. Open PRs and unknown states or event times SHALL remain visible regardless of task age. Adding --all SHALL NOT bypass retention.

#### Scenario: Old open pull request stays visible

- **WHEN** a task closed months ago has a PR known open
- **THEN** fleet status includes the task

#### Scenario: Merged history expires at the GitHub event

- **WHEN** two closed tasks have PRs merged 25 and 23 hours before the current time
- **THEN** fleet status excludes the former and includes the latter regardless of their task closure dates

#### Scenario: Closed pull request expires by close time

- **WHEN** closed tasks have unmerged PRs closed 25 hours ago, 23 hours ago and exactly 24 hours ago
- **THEN** fleet status excludes only the first task

#### Scenario: Unknown lifecycle facts are conservative

- **WHEN** a closed task has a PR with unknown state or a merged or closed state without a valid corresponding event time
- **THEN** fleet status retains it rather than using task age or observation time as the event time

#### Scenario: Finished work without a PR is omitted

- **WHEN** closed scouts, reviews or ships have no recorded or safely discovered PR
- **THEN** fleet status omits them while retaining every non-closed task

#### Scenario: Saved discovery survives copy return

- **WHEN** a closed task has saved verified PR facts but no recorded PR or surviving copy
- **THEN** fleet status uses the saved URL and lifecycle facts without reading its report or guessing another branch

### Requirement: PR lifecycle facts are durable and identity scoped

Crew SHALL save verified PR URL, state, mergedAt and closedAt learned by discovery or existing land/finish PR reads in task state separately from authoritative pr and stage. Facts SHALL apply only to their verified PR identity. Missing or failed reads SHALL NOT manufacture closure or discard usable facts. Only bounded fleet closed-PR verification SHALL add status requests beyond existing discovery. GitHub access SHALL remain read-only.

#### Scenario: Discovery records lifecycle without landing

- **WHEN** existing exact discovery returns a verified PR and lifecycle facts
- **THEN** the next fleet read without discovery can use those facts while task.pr, report stage, task state and landing remain unchanged

#### Scenario: Land or finish learns closure

- **WHEN** an existing land or finish GitHub read returns a verified PR state and merge or close timestamp
- **THEN** Crew persists these observations for later offline fleet filtering without changing the command's existing safety checks

#### Scenario: Recorded PR changes identity

- **WHEN** a task's recorded PR differs from a previously cached PR
- **THEN** lifecycle facts for the previous URL cannot expire the new PR

#### Scenario: Persistence does not overwrite concurrent lifecycle changes

- **WHEN** a discovery observation is saved while task lifecycle state changes
- **THEN** saving the observation preserves the newer task state, recorded PR, report stage and unrelated fields

### Requirement: Fleet status scales without reading historical prose

Fleet status SHALL select and project tasks using saved state without reading task briefs, reports or transcripts, inspecting copy-return safety, or querying worker terminals individually. A synthetic history of 1,000 closed tasks without visible PRs plus a fixed small visible fleet SHALL produce fewer than 16,384 UTF-8 bytes. The local no-discovery path SHALL remain well under one second for several thousand finished tasks on the target machine.

#### Scenario: Historical prose is large or inaccessible

- **WHEN** thousands of closed tasks have large or unreadable briefs and reports
- **THEN** fleet status does not read that prose or inspect their copies and returns only the minimal retained rows

#### Scenario: Payload remains bounded by relevant rows

- **WHEN** 1,000 closed tasks without PRs are added to a small visible fleet
- **THEN** the output stays below 16,384 bytes and no irrelevant historical row appears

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

### Requirement: Fleet recorded-PR verification is bounded

Only fleet status with --discover-prs SHALL verify closed-task recorded PRs whose facts are unknown, or known-open facts at least ten minutes old. It SHALL add at most five single GitHub requests per poll, within the existing serial two-second subprocess and ten-second shared budget. Existing discovery SHALL run first. Live tasks, offline fleet and legacy status SHALL add no verification requests. Successful facts SHALL persist.

#### Scenario: A poll cannot expand the budget

- **WHEN** eligible recorded links exceed the cap or existing discovery exhausts the shared deadline
- **THEN** at most five added requests start within the remaining budget and unverified tasks wait for a later poll

#### Scenario: Open facts refresh slowly

- **WHEN** a closed task has successful open facts less than ten minutes old
- **THEN** fleet discovery makes no verification request for it until the interval elapses

#### Scenario: Failed reads do not starve later rows

- **WHEN** several closed PRs cannot be verified across consecutive polls
- **THEN** best-effort rotation gives later eligible tasks a chance without turning failures into terminal facts

### Requirement: Missing PR facts require authoritative proof

Crew SHALL persist NOT_FOUND only when one response from the same credentials proves repository identity and PR-read access while the exact PR number is absent. Generic 404, permission, authentication, network and rate-limit failures SHALL remain unknown. Proven absence learned by discovery or an existing land/finish read SHALL immediately exclude closed tasks, including offline reads, without rewriting recorded URLs. Absence SHALL NOT prove a branch merged.

#### Scenario: A recorded legacy URL does not exist

- **WHEN** the repository and its PR connection are readable but the exact recorded PR is authoritatively absent
- **THEN** Crew saves NOT_FOUND and excludes the closed task immediately, without a 24-hour window or changing its URL

#### Scenario: Absence is ambiguous

- **WHEN** repository or PR-read access is unproven, or the read fails with permission, authentication, transport or rate-limit errors
- **THEN** the closed task remains included and no terminal fact is manufactured

#### Scenario: A lifecycle read learns absence

- **WHEN** an existing land or finish exact-PR read supplies the same authoritative absence proof
- **THEN** Crew saves NOT_FOUND without an extra request, preserves its recorded URL and retains any branch not proved merged

### Requirement: Finish owns every crew-started terminal of a task

Crew SHALL retain the identities of every terminal it starts for a task, including spawn, relaunch, automatic hand-over and reviewer workers. Finish SHALL stop and remove all proven task-owned terminals before returning the copy, retrying unconfirmed cleanup. Crew SHALL never adopt a terminal solely because it occupies the copy or shares labels. Legacy tasks without history SHALL retain their recorded terminal as ownership evidence.

#### Scenario: Relaunched task has surviving owned terminals

- **WHEN** a reported task has more than one recorded crew-started terminal, including an earlier or later replacement
- **THEN** finish stops and removes every owned terminal rather than treating older owned terminals as foreign holders

#### Scenario: Hand-over and reviewer launches retain ownership

- **WHEN** crew starts a replacement automatically or starts and replaces a reviewer worker
- **THEN** each launched address remains recorded on its own task and is eligible for that task's finish cleanup

#### Scenario: An unrelated terminal shares the copy or labels

- **WHEN** a terminal crew did not start occupies the copy or presents matching task labels
- **THEN** finish never closes it or infers ownership from those facts

#### Scenario: Multiple terminal cleanup is interrupted

- **WHEN** one owned terminal's stop or removal is unconfirmed
- **THEN** crew retains pending cleanup and the copy, and a later finish retries without forgetting the other owned terminals

#### Scenario: Existing task has no terminal history

- **WHEN** finish loads an old task record containing only its current terminal
- **THEN** that recorded terminal is handled compatibly without bulk record migration or guessing missing earlier terminals

### Requirement: Worker briefs keep disposable work outside the copy

Worker briefs SHALL direct proof pictures and scratch into the task's folder in the crew home, outside the working copy. Briefs SHALL require workers to stop disposable instances they started before reporting. This guidance SHALL apply to ordinary workers, reviewers and replacement workers through their task brief.

#### Scenario: Worker receives its brief

- **WHEN** crew prepares a task brief
- **THEN** it names that task's external scratch location and requires disposable instance shutdown before the report and done command

### Requirement: Cleanup reports discarded contents clearly

Finish SHALL print one clear cleanup summary identifying discarded contents or saying none were discarded. Land encountering a verified merged task SHALL use the same guarded cleanup and summary, including its already-landed path. Postponed or failed returns SHALL not claim scratch was discarded before it was removed.

#### Scenario: Finish discards closed-PR scratch

- **WHEN** finish successfully removes ignored scratch and returns the copy
- **THEN** one cleanup line identifies the ignored scratch discarded, the terminal cleanup and the copy disposition

#### Scenario: Land encounters a merged task

- **WHEN** land proves its task's existing PR merged, including on repeated land
- **THEN** it attempts the same safe cleanup and prints the discarded-contents summary rather than only returning the recorded link

#### Scenario: No disposal or postponed disposal

- **WHEN** a cleanup finds no scratch or the copy must remain held or protected
- **THEN** its summary distinguishes nothing discarded from successful disposal and identifies the remaining blocker

### Requirement: Project names stay out of git refs and working-copy paths

Crew SHALL NOT use a project name as any part of a git ref or of a working-copy name crew makes itself. A task branch SHALL be built from the task ID, and a plain working copy SHALL be named from the task ID. A delivery-managed copy is named by delivery from the repository folder, not by crew, so it MAY contain the folder's dot name. A leading-dot project name therefore never reaches a git ref.

#### Scenario: Ship work in a leading-dot project

- **WHEN** an owner spawns ship work in a plain-workflow project named `.xrbuild`
- **THEN** the task's branch and working-copy folder are named from the task ID and contain no part of the project name

### Requirement: Worker-space mode is an immediate home setting

Crew SHALL provide `crew config worker-space` to show and `crew config worker-space combined|per-project` to change the persistent mode. Missing configuration SHALL mean combined. Reads SHALL be open; the positional setter SHALL require the owner, with only the explicit local setter exempt. Independent admission SHALL use the latest ordered setting without restart. Invalid values SHALL be refused without changing configuration or live work.

#### Scenario: Existing home has no setting

- **WHEN** a home without a worker-space setting launches tasks for two projects
- **THEN** both use the existing combined space identity and the show command reports combined

#### Scenario: Owner changes the mode

- **WHEN** the owning coordinator sets per-project and next admits a new independent task
- **THEN** that task uses occupancy-aware per-project selection without a session restart, possibly joining an exclusive combined space, and no existing terminal is moved

#### Scenario: Setting access is invalid or unauthorized

- **WHEN** a non-owner uses the positional setter or an invalid mode is supplied through either setter
- **THEN** Crew refuses and leaves settings, registry entries, terminals and spaces unchanged

#### Scenario: Registration and settings change concurrently

- **WHEN** a setting change races project registration or task admission
- **THEN** registry data is preserved and each admitted task uses one complete setting snapshot ordered before or after the setting change

#### Scenario: Mode changes while a spawn is in progress

- **WHEN** a mode change races a spawn's initial task reservation
- **THEN** reservation before the change retains its saved placement even if Core starts later, while reservation after the change uses the new selection policy, without moving or relabeling another worker

### Requirement: New workers group by the selected mode

Crew SHALL request the home-wide combined identity in combined mode. In per-project mode it SHALL first reuse a same-home, machine-local Crew space with at least one live unfinished worker and no live unfinished worker of another placement project; otherwise it SHALL request the canonical project identity. Empty spaces and finished tasks SHALL NOT establish reuse. Exact registered names and dots SHALL be preserved in project identity; identities SHALL NOT cross machines.

#### Scenario: Two projects use per-project mode

- **WHEN** tasks for herdr-app and crew are spawned in per-project mode
- **THEN** they advertise distinct automatic space identities and new canonical project spaces request their repository folder display names rather than deriving titles from project IDs

#### Scenario: Same project already has a space

- **WHEN** another independent task for that project is spawned in per-project mode
- **THEN** it joins an eligible occupied space instead of requesting a different identity, preferring the canonical project space if several eligible spaces already exist

#### Scenario: Legacy combined contains only this project

- **WHEN** the combined identity holds only live unfinished workers of project P and no occupied canonical P space is eligible
- **THEN** a new independent per-project P task joins that combined identity and saves version-one combined placement with project P and no requested name

#### Scenario: Combined contains more than one project

- **WHEN** live unfinished workers of P and Q occupy combined
- **THEN** it is not eligible for either project's independent per-project admissions, which use an eligible project space or their canonical identity

#### Scenario: Finished history or empty space

- **WHEN** a former space has no live unfinished workers, even if finished task records or finished-task terminals still reference it
- **THEN** it does not establish reuse and a new independent task uses another eligible occupied space or requests its canonical project identity

#### Scenario: A dotted project has a pooled copy

- **WHEN** a task for `.xrbuild` or `agentnumberone.dev` starts in a delivery pool slot
- **THEN** its project remains exact, new canonical project placement preserves the repository folder's dots and capitalization in its display name, and joining combined does not add a project-name label

#### Scenario: No workers have been launched

- **WHEN** a project is registered or the mode is changed without spawning a task
- **THEN** Crew does not create a space or launch a keeper terminal

#### Scenario: A remote machine has matching local IDs

- **WHEN** another machine has similarly named spaces or terminal addresses
- **THEN** those identities remain machine-qualified and do not authorize cross-machine attachment or cleanup

#### Scenario: Personal space has the same displayed name

- **WHEN** a personal space shares a project's displayed name but not its exact home-scoped automatic identity
- **THEN** Crew neither reuses nor renames that personal space and does not delete it when finishing the project's workers

### Requirement: Task placement survives mode changes and replacement

Crew SHALL retain a task's selected space independently of subsequent home settings. Reviewers SHALL inherit the reviewed task's placement; relaunch and automatic hand-over SHALL inherit the replaced task's placement. Mode changes SHALL NOT move, relabel or interrupt running workers. New independent tasks SHALL follow the current selection policy, without rewriting older tasks' saved placement.

#### Scenario: Combined changes to per-project during work

- **WHEN** combined tasks remain running while the owner selects per-project
- **THEN** a new independent task joins combined only if its qualifying live workers are exclusively that project; mixed combined is skipped, and existing tasks, their reviewers and replacements retain placement and remain finishable

#### Scenario: Per-project changes to combined during work

- **WHEN** project-bound tasks remain running while the owner selects combined
- **THEN** new independent tasks for projects both with and without an existing project space use the combined space, while existing tasks, their later reviewers and replacements retain their project placement and remain finishable

#### Scenario: Mode switches back

- **WHEN** the owner selects a mode previously used by still-occupied spaces
- **THEN** combined selects its fixed identity and per-project re-evaluates current exclusive occupancy, without moving the other tasks

#### Scenario: Provider stop starts a replacement

- **WHEN** quota/login recovery or manual relaunch starts a replacement after the mode changed
- **THEN** the replacement advertises the task's saved placement and preserves its copy and terminal-ownership history

#### Scenario: A previously reused combined space becomes mixed

- **WHEN** switching back to combined or an older task's inherited launch brings another project into that combined identity
- **THEN** existing workers remain untouched and subsequent independent per-project selection treats the mixed space as ineligible

### Requirement: Self-repair placement identifies Crew safely

Crew self-repairs SHALL use combined placement in combined mode. In per-project mode they SHALL use the crew placement project only when that registration identifies Crew's own repository; otherwise they SHALL use crew:self. Independent repair admission SHALL reuse an eligible exclusive occupied space for that placement project before requesting its canonical identity. An unrelated crew registration SHALL NOT receive the fixer. Repair task identity and inheritance SHALL remain unchanged.

#### Scenario: Crew source is registered accurately

- **WHEN** a new per-project self-repair starts and the crew registration identifies the tool's repository
- **THEN** it selects an eligible occupied space for that placement project or its canonical project identity while retaining its internal repair task identity

#### Scenario: Crew registration is missing or unrelated

- **WHEN** a new per-project self-repair starts without a matching crew registration
- **THEN** it selects an eligible occupied crew:self space or requests the internal repair space using its repository-directory display name rather than joining an unrelated project's space

#### Scenario: Shared repair placement protects registration identity

- **WHEN** an unfinished self-repair or one with a copy waiting shares a registered crew project's placement
- **THEN** removing or repointing that registration is refused until the reference is released, preventing an unrelated repository from joining the occupied repair space

### Requirement: Space cleanup never expands terminal ownership

Crew SHALL remove only terminals it recorded starting, never close an entire space, and leave automatic empty-space removal to Herdr. Finishing one task SHALL preserve spaces still occupied by other workers or foreign tabs. Even force SHALL NOT close a foreign terminal. Reports alone SHALL NOT remove a worker's space; unavailable or unconfirmed cleanup SHALL retain existing safety protections.

#### Scenario: Last task finishes in an empty automatic space

- **WHEN** finish removes the project's final owned worker terminal and no other tab remains
- **THEN** the automatic space is eligible for Herdr's zero-tab removal while other occupied project spaces remain unaffected

#### Scenario: Another project task remains

- **WHEN** one of several tasks in a project space finishes
- **THEN** Crew removes only that task's recorded terminals and the remaining workers keep their space

#### Scenario: Foreign terminal occupies the worker space

- **WHEN** the last Crew task finishes but a terminal Crew did not create remains in that space, including at another cwd
- **THEN** Crew leaves that terminal untouched even with force and the nonempty space remains

#### Scenario: Worker was moved into an ordinary space

- **WHEN** finish removes an owned worker terminal that the person moved into an ordinary space
- **THEN** Crew does not issue a close/delete operation on that space or any unrelated tab

#### Scenario: Worker reports or removal is uncertain

- **WHEN** a worker reports without finish or Core cannot confirm its terminal removal
- **THEN** Crew does not use the report or uncertainty to delete a space or bypass terminal/copy safeguards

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

### Requirement: Approval coverage preserves reviewed work

Crew SHALL retain the last approved head independently of later findings. Approval SHALL cover that head and later verified delivery-App finalization or clean base-merge commits only. Non-covered descendant changes SHALL require a delta review; replacement history SHALL require a full review. Unknown evidence SHALL NOT authorize coverage.

#### Scenario: Delivery finalization follows approval

- **WHEN** both GitHub author and committer identify the trusted delivery App and each later task-lineage commit is a single-parent finalize or refinalize for this change touching only its active or archive folders and affected spec folders
- **THEN** the earlier approval covers the new head without another review

#### Scenario: Delivery merges the base without edits

- **WHEN** a later task-lineage commit belongs to the trusted delivery App, has two parents with its second parent on the base branch, and its tree equals the conflict-free merge of its parents
- **THEN** that base merge does not invalidate approval or cause imported base commits to be treated as worker changes

#### Scenario: An unapproved change follows approval

- **WHEN** the approved head is an ancestor but a later task commit is human-authored, has untrusted identity, changes unrelated paths, or is not a permitted finalization or clean merge
- **THEN** crew retains the approved head, records that a delta review is needed and does not describe the prior APPROVE as CHANGES NEEDED

#### Scenario: Force-push removes the approved head

- **WHEN** the approved head is not an ancestor of the current head
- **THEN** crew retains historical evidence but requires a full review rather than a delta

#### Scenario: Coverage cannot be established

- **WHEN** commit identity, ancestry, path scope or merge-tree evidence is unavailable or malformed
- **THEN** crew does not claim approval covers the current head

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

### Requirement: Review handoffs use targeted tests and classified findings

Worker briefs SHALL request only useful targeted tests, publication and immediate reporting without waiting for CI or a delivery bot. Reviewer briefs SHALL require the fixed head, targeted tests where useful, an exact first-line verdict and What I checked even on APPROVE. Every finding SHALL be BLOCKING or FOLLOW-UP; CHANGES NEEDED SHALL require at least one BLOCKING finding. Neither brief SHALL require a full local suite.

#### Scenario: Worker hands off work

- **WHEN** crew prepares a ship brief
- **THEN** it requests targeted commands/results and reporting as soon as the work is pushed, allowing CI and review to proceed in parallel

#### Scenario: Reviewer has only follow-ups

- **WHEN** findings concern wording, edge cases or polish rather than failure of the claimed behavior, data loss or getting stuck
- **THEN** the brief requires FOLLOW-UP findings under APPROVE and a short What I checked section, with follow-ups queued by the coordinator rather than holding the merge

#### Scenario: Reviewer finds a blocker

- **WHEN** the change does not do what it claims, can lose data or can get stuck
- **THEN** the brief requires a BLOCKING finding and CHANGES NEEDED, with file/line, impact and reproduction details

#### Scenario: Delta review excludes only proven delivery work

- **WHEN** the current head descends from the last reviewed head or retained approval and a fix needs review
- **THEN** the brief identifies only that fix range and unapproved commits, links prior blockers for rechecking, excludes only verified permitted delivery commits and requests targeted tests where useful

#### Scenario: First review requested changes

- **WHEN** the first review reports BLOCKING findings and the worker pushes a descendant fix without any earlier APPROVE
- **THEN** the second review covers only that fix while rechecking prior blockers rather than re-reviewing unchanged work

#### Scenario: Unapproved spec changes remain visible

- **WHEN** a human or unverified commit changes specs after an approval
- **THEN** that change remains in the delta review rather than being excluded by a blanket spec-path filter

### Requirement: Coordinator instructions use the parallel fix loop

Crew's coordinator instructions SHALL keep an event wait active for outstanding work, re-entering after each event. Instructions SHALL explain opt-in automatic review, manual combined fixes, classified findings, fix-only subsequent review and escalation after two failed rounds. Merge readiness SHALL require covered approval and green required checks. New scope SHALL start a new task; existing homes SHALL refresh rules at start. Merging SHALL remain the person's unless explicitly authorized.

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

- **WHEN** wait returns a report, review or CI event with outstanding work remaining
- **THEN** the coordinator handles that event and waits again rather than waiting for the person to request status

### Requirement: Plain land publishes repairs to its existing PR

For a reported plain ship with an existing open exact PR, crew land SHALL publish new committed work to the same branch using an ordinary push and refresh review coverage. It SHALL NOT create a second PR or force-push. Dirty copies, wrong branch/PR identity, closed PRs and conflicting remote history SHALL NOT authorize publication. Existing verified-merged cleanup SHALL remain guarded.

#### Scenario: Plain worker fixes a landed PR

- **WHEN** a reported plain ship has clean follow-up commits and its existing PR is open on the recorded repository and branch
- **THEN** land pushes the new commits to that PR and updates review freshness without opening another PR

#### Scenario: Existing PR has no new local commits

- **WHEN** a reported plain ship's existing open PR already contains its head
- **THEN** repeated land is idempotent and reports the same link

#### Scenario: Publication would overwrite work

- **WHEN** local work is dirty, the remote branch diverged or advanced incompatibly, or PR identity/state is unproven
- **THEN** land refuses safely without a forced update or replacement PR

### Requirement: Task terminals advertise their pull request

Crew SHALL publish a known full PR URL as `crew.pr` on a reviewer terminal at launch and on ship/fix terminals at launch or when report, land or verified status discovery learns the URL. Later knowledge SHALL update the recorded current terminal, not require a replacement launch. Discovered URLs SHALL NOT become authoritative task.pr merely to label a terminal.

#### Scenario: Reviewer starts for a known PR

- **WHEN** crew launches a reviewer for a task with a known implementation PR
- **THEN** the reviewer terminal has crew.kind=review and crew.pr equal to that PR's full URL, independent of its checkout branch

#### Scenario: Ship or fixer starts with a known PR

- **WHEN** crew launches a ship/fix worker or its replacement with a known task PR
- **THEN** that terminal receives the full URL as crew.pr

#### Scenario: Report first identifies a PR

- **WHEN** a worker's accepted report supplies its task PR
- **THEN** crew updates crew.pr on that task's existing terminal without relaunching it

#### Scenario: Land first identifies a PR

- **WHEN** land records or opens the task's PR
- **THEN** crew updates crew.pr on the ship/fix terminal

#### Scenario: Discovery first identifies a PR

- **WHEN** explicit status discovery saves an exact verified PR observation for a task with a recorded terminal
- **THEN** crew best-effort publishes its URL there while leaving authoritative task.pr, stage and delivery state unchanged

### Requirement: Ship review context survives terminal loss

Crew SHALL persist reviewRound and lastFinding for ship work and publish them as crew.round and crew.finding on its current terminal. Round SHALL start at 1 and increase once per distinct review reporting CHANGES NEEDED. lastFinding SHALL contain the first line of the latest BLOCKING finding, sanitized to one line without control characters and at most 200 Unicode code points. APPROVE SHALL clear lastFinding and crew.finding without resetting the round.

#### Scenario: First ship round

- **WHEN** ship work starts before any changes-requesting review
- **THEN** its round is 1 and no blocking finding is advertised

#### Scenario: Changes are requested

- **WHEN** a reviewer reports CHANGES NEEDED with classified findings
- **THEN** the ship round increases by one and its finding becomes the first BLOCKING finding's first line, not a preceding FOLLOW-UP or heading

#### Scenario: Verdict bookkeeping repeats

- **WHEN** the same review verdict is processed twice, including local and PR-head bookkeeping in one command
- **THEN** the round increases only once for that reviewer

#### Scenario: Finding text is unsafe or long

- **WHEN** a BLOCKING finding contains control characters or exceeds the length limit
- **THEN** stored and published text contains no control characters and is truncated safely without splitting a Unicode code point

#### Scenario: Approval clears the finding

- **WHEN** the latest valid review verdict is APPROVE
- **THEN** lastFinding becomes null and the ship terminal's crew.finding is removed or emptied, while the current round remains unchanged

#### Scenario: No blocking line is available

- **WHEN** a legacy CHANGES NEEDED report has no identifiable BLOCKING finding
- **THEN** the round advances once and lastFinding is null rather than fabricated from unrelated prose

### Requirement: Ordinary JSON status exposes review context

Ordinary status --json SHALL add reviewRound and lastFinding per task using saved task metadata, even without a live terminal. Ship/fix tasks without saved review context SHALL default to 1 and null. Reviewer and other scout tasks SHALL return null for these fields. Status SHALL NOT read reports to derive them. The minimal fleet v1 shape SHALL remain unchanged.

#### Scenario: Worker terminal has ended

- **WHEN** ordinary JSON status includes a ship whose terminal ended after a changes-requesting review
- **THEN** reviewRound and lastFinding retain the saved context without depending on terminal labels

#### Scenario: Legacy task or unrelated scout

- **WHEN** ordinary JSON status includes tasks lacking saved review context
- **THEN** ships/fixers expose reviewRound=1 and lastFinding=null, and scouts/reviewers expose both fields as null

#### Scenario: Fleet consumer keeps its contract

- **WHEN** status --json --view fleet is requested
- **THEN** no reviewRound or lastFinding fields are added to fleet v1 rows

### Requirement: Terminal metadata is best effort

Crew SHALL bound terminal-metadata writes and never fail an otherwise successful command because labeling fails. Failures SHALL emit one single-line warning per affected hook on stderr, preserve saved task/report/verdict outcomes and leave JSON stdout valid. Metadata hooks SHALL NOT add GitHub requests, retries, background sweeps or mutations of unrelated terminals or labels.

#### Scenario: Terminal has ended or Core is unavailable

- **WHEN** a metadata hook cannot label its task's recorded terminal
- **THEN** the command continues with its normal exit result and saved facts, with one warning line and no retry

#### Scenario: GitHub advisory labels are disabled

- **WHEN** repository advisory-label writes are opted out or fail
- **THEN** local terminal metadata and persisted review context still update independently

### Requirement: Local worker-space support is explicitly discoverable

Crew SHALL support the read-only, home-independent `crew config worker-space --capabilities --json` probe. Exit 0 SHALL return one JSON object with capability `worker-space-local-set`, version 1, modes combined and per-project, and explicitHome true. Help SHALL advertise `worker-space-local-set v1`. Clients SHALL require the successful versioned probe, not infer support from a release number.

#### Scenario: Desktop probes without a home or terminal

- **WHEN** a non-terminal caller probes in an uninitialized environment with Core unavailable
- **THEN** Crew returns the capability object without creating files, discovering a home or querying Core

#### Scenario: Older binary cannot prove support

- **WHEN** a probe fails, emits non-JSON or lacks the expected capability, version, modes or explicitHome marker
- **THEN** it does not authorize the app setter or any owner-identity, direct-file or start/end workaround

### Requirement: Explicit local setting authority changes only worker-space

Crew SHALL accept `crew config worker-space --set-local combined|per-project --home <absolute-home> --json` under ordinary local filesystem authority without terminal ownership. It SHALL change only workerSpaceMode using the registry transaction, preserving all other metadata and owner/task/session/project state. This authority SHALL NOT extend to another setting or command, elevate privileges, query Core or transfer ownership.

#### Scenario: Another owner is live

- **WHEN** a local process with no terminal identity sets a valid mode for an initialized home owned by another live coordinator
- **THEN** the mode changes successfully without altering the owner or any existing worker placement

#### Scenario: Owner liveness is unknown

- **WHEN** a local process sets the mode while the recorded owner's Core state is unknown
- **THEN** Crew applies the setting without asking Core or changing the owner

#### Scenario: Home is unowned

- **WHEN** a local process sets the mode in an initialized home with no owner or a stale owner
- **THEN** Crew applies only the setting without requiring start, creating an owner or taking over

#### Scenario: Mode or arguments are invalid

- **WHEN** the local setter receives an unsupported mode, missing required option, duplicate option, unknown flag, extra argument or a positional setter mixed with local options
- **THEN** Crew returns a JSON refusal without changing the home or granting authority to another operation

#### Scenario: Metadata remains intact

- **WHEN** the local setter changes an initialized registry containing projects and unknown metadata
- **THEN** every field except workerSpaceMode remains semantically identical, owner/task/rules files remain byte-identical and live terminals receive no mutations

### Requirement: Local setting targets only an existing initialized home

The local setter SHALL require an explicit absolute local home, independent of cwd, environment and default-home discovery. It SHALL validate the canonical existing directory, version-1 registry with nonempty tag and valid projects/mode, and real tasks directory. Missing, malformed or redirected registry/home structure SHALL refuse without initialization, migration or writes outside the validated home. Registry links SHALL NOT redirect writes.

#### Scenario: Target does not exist

- **WHEN** the explicit home path is missing
- **THEN** Crew returns home-not-found and does not create that path, a registry, lock or parent directory

#### Scenario: Target is not initialized

- **WHEN** the target is an empty folder, project directory or registry-shaped file without initialized home structure
- **THEN** Crew returns home-not-initialized or invalid-registry and does not repair or create anything

#### Scenario: Ambient discovery points elsewhere

- **WHEN** cwd or CREW_HOME identifies another valid home but the explicit target is absent or invalid
- **THEN** Crew refuses that explicit target without falling back or writing to the ambient home

#### Scenario: Target redirects a registry or task directory

- **WHEN** crew.json is a symlink, hard link or nonregular file, or tasks redirects outside the canonical home
- **THEN** Crew refuses with invalid-home and preserves all outside files

#### Scenario: Home alias resolves to initialized canonical directory

- **WHEN** an absolute directory alias resolves to a real initialized local home
- **THEN** Crew validates the real target and operates only beneath that canonical directory, returning its canonical slash-normalized path

#### Scenario: Target is not an absolute local directory

- **WHEN** the supplied target is relative, drive-relative, a file, or a Windows UNC/device path
- **THEN** Crew returns invalid-home without writing any target

#### Scenario: Target changes before its transaction

- **WHEN** the canonical directory or registry becomes absent, replaced or unsafe before the locked setting update
- **THEN** Crew refuses rather than recreating initialization or publishing to a redirected target

### Requirement: Local setter returns truthful versioned JSON

The local setter SHALL emit one stdout object with capability, version, ok, home, mode and changed. Success SHALL use exit 0 and report effective mode at its ordered transaction point; no-op SHALL report changed false without a registry rewrite. Refusal SHALL report ok false, mode null, changed false and error code/message. Exit 2 SHALL cover arguments/home/registry, 3 lock contention, 4 IO failure and 70 unexpected defects, without success claims.

#### Scenario: Requested mode changes

- **WHEN** atomic publication succeeds for a different mode
- **THEN** the result identifies capability worker-space-local-set version 1, ok true, canonical home, the requested mode and changed true

#### Scenario: Effective mode already matches

- **WHEN** combined is requested with no stored mode or the requested mode equals the stored mode
- **THEN** Crew returns successful effective mode and changed false without rewriting crew.json

#### Scenario: Registry lock is busy

- **WHEN** the existing bounded registry-lock wait expires
- **THEN** Crew returns exit 3 and registry-busy JSON without stealing the lock or changing registry content

#### Scenario: Filesystem or unexpected failure

- **WHEN** the local setting handler cannot safely read, lock or publish, or encounters an unexpected defect
- **THEN** it returns the appropriate JSON refusal without claiming an effective mode or writing crash state to a discovered/default home

### Requirement: Local changes retain admission ordering

Local worker-space changes SHALL share registry serialization with project edits and independent task reservation. Already admitted tasks SHALL retain saved placement even if launched after a change; later independent admissions SHALL use the current ordered selection policy. Reviews and replacements SHALL retain inherited placement. No setter SHALL move, relabel or interrupt existing work or mutate native spaces.

#### Scenario: Spawn pauses after reservation

- **WHEN** a combined spawn reserves its task and pauses before launch while a local setter changes to per-project
- **THEN** that spawn launches with combined metadata and labels, while a later independent admission uses occupancy-aware per-project selection

#### Scenario: Local change precedes reservation

- **WHEN** the local setter commits per-project before an independent task reserves its record
- **THEN** the new task selects placement by current exclusive occupancy without restarting its coordinator

#### Scenario: Project addition races local setting

- **WHEN** project registration and local setting run concurrently
- **THEN** both successful changes persist without losing unrelated metadata or writing stale snapshots

### Requirement: Plain status exposes the current future-placement mode

Plain crew status SHALL show the current effective worker-space mode after the home/owner line, explaining that it affects new admissions only and existing workers keep placement. The getter SHALL remain available without ownership. Observation SHALL NOT send terminal input, restart sessions, reconcile spaces or add fields to legacy full or minimal fleet JSON.

#### Scenario: Coordinator inspects after desktop change

- **WHEN** the owner next runs plain status after a local setting change
- **THEN** status displays the updated mode even with no tasks, and no restart or asynchronous terminal message is needed

#### Scenario: Existing JSON consumer inspects after change

- **WHEN** a caller requests legacy status JSON or fleet JSON
- **THEN** no worker-space field or notification metadata is added and the existing serialized contract remains unchanged

### Requirement: Fleet task project preserves authoritative task identity

Fleet tasks SHALL include project as the exact nonempty recorded string from full status, or null when absent or unusable. Crew SHALL NOT infer project from labels, cwd, titles or current registry membership. Adding project SHALL NOT change other fleet fields, version markers, retention, discovery or authority. Internal repairs SHALL retain crew:self even when verified placement shares the registered crew space.

#### Scenario: Registered project spelling is preserved

- **WHEN** combined or per-project tasks use a dotted registration such as .xrbuild or agentnumberone.dev
- **THEN** fleet task project equals the exact recorded full-status project with no normalization

#### Scenario: Internal repair uses a placement alias

- **WHEN** an internal repair with task project crew:self requests either internal crew:self placement or a verified registered crew placement
- **THEN** its fleet project remains crew:self, equal to full status, without rewriting task or placement identity

#### Scenario: Historical retained task lost its registration

- **WHEN** a closed task remains visible through its PR but its registration or working copy is gone
- **THEN** its fleet project remains the recorded project without new registry or repository verification

#### Scenario: Project evidence is missing

- **WHEN** a visible task has no nonempty string project
- **THEN** fleet emits project null rather than omitting the field or inventing evidence from labels

#### Scenario: Indexed reads preserve project updates

- **WHEN** fleet reads a cold, warm, changed or rebuilt summary index
- **THEN** every visible task project agrees with current authoritative task state without extra per-worker Core or network calls

### Requirement: Occupancy proof is conservative and reservation ordered

Crew SHALL bind reuse evidence to authoritative unfinished task identity, recorded launched terminals, validated placement and live local Core labels. Ambiguous or unavailable evidence SHALL refuse admission before copy or terminal creation rather than invent exclusivity. Concurrent admissions SHALL serialize saved placement decisions; in-flight admissions SHALL NOT create a second identity for the same project or allow conflicting projects to claim combined as exclusive.

#### Scenario: Labels are not task authority

- **WHEN** a live terminal claims Crew placement but has no matching recorded task-owned launch, conflicts with task identity, or has invalid placement metadata
- **THEN** it cannot establish exclusive reuse and unresolved local Crew occupancy refuses admission without adopting or stopping the terminal

#### Scenario: Read-only probes are unavailable

- **WHEN** Core or required task records cannot establish local occupancy
- **THEN** independent per-project admission refuses with a retryable explanation before creating a task, copy or terminal, preserving settings and live work

#### Scenario: Same-project spawns race

- **WHEN** two independent P spawns race while an exclusive combined space qualifies or while neither has a worker yet
- **THEN** their reservations select the same identity, or one safely waits or refuses for retry; neither silently creates a second identity from a stale snapshot

#### Scenario: Different-project spawns race

- **WHEN** independent P and Q spawns race with a combined candidate or pending reservations
- **THEN** incompatible pending placements prevent that identity being claimed as exclusive by the other project, while inherited placement remains unchanged

#### Scenario: A reservation is still launching

- **WHEN** a relevant task is preparing and its terminal has not been published
- **THEN** its saved placement constrains concurrent selection without counting it as live occupancy; an unresolved launch can cause bounded retry or refusal, not adoption of an empty space

### Requirement: Project-space display names preserve directory spelling

Crew SHALL derive newly requested per-project space names from the repository folder basename, preserving original capitalization and leading dots, matching Herdr's directory-derived Agents headings for repository-named working copies. Display names SHALL NOT change command project IDs, placement project keys or automatic space IDs. Pool hash parents and slot numbers SHALL NOT become project display names. Combined placement SHALL continue to omit a requested name.

#### Scenario: Mixed-case repository folder

- **WHEN** project `myworkflows` is registered for `D:/Git/MyWorkflows` and has no eligible occupied space
- **THEN** its new per-project space requests `MyWorkflows` while the project key stays `myworkflows` and its automatic identity retains `-project-myworkflows`

#### Scenario: Dot-prefixed repository in a hashed pool

- **WHEN** project `.xrbuild` uses a working copy such as `C:/Users/me/.treehouse/.xrbuild-a1b2c3/2/.xrbuild`
- **THEN** its new per-project display name is `.xrbuild`, not the hashed parent or slot number, and its project identity remains distinct from `xrbuild`

#### Scenario: Registry alias differs from repository basename

- **WHEN** a registered project ID is an alias for a repository whose folder has a different name
- **THEN** a new canonical space uses the repository folder spelling for display and the exact alias for commands and placement identity

### Requirement: Saved project-space names remain compatible

Crew SHALL accept legacy project-ID names and saved directory-derived names without recalculating inherited placement from current registry spelling. An eligible occupied canonical space SHALL retain its validated saved name when joined, reviewed or replaced. Crew SHALL NOT rename occupied spaces or use display-name resemblance as occupancy or ownership proof. Invalid identities, contradictory labels and ambiguous occupancy SHALL retain conservative refusal behavior.

#### Scenario: Old lower-case space already has workers

- **WHEN** an occupied canonical space for `myworkflows` has saved name `myworkflows` and the repository folder is `MyWorkflows`
- **THEN** a new worker joins the same automatic identity with the existing saved name without duplication, relabeling existing workers or renaming the space

#### Scenario: New directory-cased placement is inherited

- **WHEN** a task saved with display name `MyWorkflows` gets a reviewer, manual relaunch or automatic hand-over after a mode switch
- **THEN** its replacement or reviewer retains that saved placement and name without altering command project identity

#### Scenario: Placement evidence is contradictory

- **WHEN** a recorded worker's name label differs from its saved placement, or its space ID or project key is invalid
- **THEN** the evidence does not authorize joining, moving or stopping any worker and admission refuses before allocating a copy or launching a terminal

### Requirement: Workflow detection uses repository signals

Crew SHALL recognize shared delivery from repository instructions, its named change-delivery skill or shared delivery caller workflow, not a project name. Listing and ship admission SHALL inspect the same allocation-source snapshot and available tools. Explicit kind SHALL win, followed by legacy gate/workflow precedence. Without a choice, detection SHALL be refreshed for each admission. Detection SHALL NOT rewrite registrations or reinterpret admitted tasks from their allocated copies.

#### Scenario: Source repository is added without an override

- **WHEN** a folder containing the change-delivery skill is registered under any valid name without a workflow override and delivery is available
- **THEN** future ship workers receive the plan-first delivery brief even without a shared AGENTS template header

#### Scenario: Existing plain selection gains a delivery signal

- **WHEN** a previously registered project now carries a delivery signal and a ship task is spawned
- **THEN** automatic selection detects workflow, explicit Plain remains Plain with a concise advisory, and stored registration fields are unchanged

#### Scenario: Registered folder and allocated copy disagree

- **WHEN** the registered folder resolves to Plain but a newly allocated published-default copy contains delivery instructions, or the reverse
- **THEN** JSON listing and the admitted task both use the published-default snapshot when delivery allocates from origin, with registered-checkout staleness exposed separately rather than substituting the local kind

### Requirement: Project kinds are discoverable and authoritative

Crew SHALL expose home-free project-kinds v1 JSON from project and root probes, advertising JSON listing, kind setting, explicit home, expected path and workflow/plain/gate. Capability flags SHALL advertise non-owner kind setting and provenance. JSON listing SHALL return canonical home and exact name/path with effective kind, explicit/legacy/detected source and availability. Explicit selections SHALL govern future ships; unavailable selections SHALL refuse, not fall back.

#### Scenario: Desktop discovers and lists

- **WHEN** a desktop probes capabilities and requests project list JSON from an initialized home
- **THEN** it gets one versioned capability object and an authoritative complete projects array, including an empty array for an empty registry, without Core queries or task mutations

#### Scenario: Selected kind cannot be honored

- **WHEN** an explicit workflow or gate selection lacks its required tool or gate remote
- **THEN** selection or spawn refuses clearly rather than silently delivering as Plain or another mode, and listing retains that explicit kind with unavailable status

#### Scenario: Registered checkout is behind published default

- **WHEN** the registered HEAD is a strict ancestor of the published default and its delivery signals differ
- **THEN** listing reports the published snapshot's effective kind and checkoutStale true; spawn captures that same kind under unchanged inputs

#### Scenario: Published automatic selection cannot be established

- **WHEN** delivery uses origin but its default head or required objects cannot be read within bounded operations
- **THEN** automatic listing and admission refuse kind-unavailable rather than advertising or launching a guessed Plain task

#### Scenario: Choice and detection are distinguishable

- **WHEN** projects have a stored kind, only a legacy workflow override, or neither
- **THEN** listing identifies their selection source as explicit, legacy or detected respectively, while its effective kind predicts the next admission under unchanged registry, repository and tool inputs

### Requirement: Project kind updates preserve registration identity

Crew SHALL provide a local kind-only setter requiring an explicit initialized absolute home, an existing project and matching canonical expected path, without terminal ownership or Core queries. Under registry serialization it SHALL change only stored kind, preserving folder, legacy workflow, gate skips and unknown fields. Unknown projects/kinds and unsafe or changed homes/paths SHALL refuse without re-registration, takeover or task changes. Repeated stored selection SHALL be a no-op.

#### Scenario: Safe kind-only change

- **WHEN** any local caller selects an available kind for an existing matching name/path, whether the home is unowned or owned by another coordinator
- **THEN** Crew returns canonical home, exact project identity, requested kind and a truthful changed boolean, with only that registration's kind field altered

#### Scenario: Refusal is structured and harmless

- **WHEN** the project was removed or repointed, arguments or kind are invalid, or registry locking fails
- **THEN** Crew returns nonzero versioned JSON with a stable refusal code and does not initialize, re-register, transfer ownership or mutate tasks

#### Scenario: Owner metadata is irrelevant to a kind-only edit

- **WHEN** the initialized home has stale, malformed or unverifiable owner metadata but its home, project and path guards pass
- **THEN** the kind-only setter does not read or repair owner metadata, consult Core, stop terminals or refuse solely because of that metadata

### Requirement: Admitted tasks retain their delivery selection

Crew SHALL capture effective delivery kind at ship reservation ordered with kind updates. Later settings or repository detection SHALL NOT change existing task briefs, delivery kind or behavior during report, status, review, land, relaunch or hand-over. The next admission after a successful setter SHALL use the fresh registration without coordinator restart. Legacy tasks SHALL retain their saved workflow/gate fields without bulk migration.

#### Scenario: Setter commits before reservation

- **WHEN** a non-owner's kind change commits before the owner's next ship reservation
- **THEN** that task captures the new kind without restarting or messaging the coordinator

#### Scenario: Setter commits after reservation

- **WHEN** a spawn reserves its task then pauses during copy allocation while the project kind changes
- **THEN** that spawn launches with its reserved delivery selection while subsequent admissions use the new selection

#### Scenario: Existing running or reported work continues

- **WHEN** a project changes among Plain, Workflow and Gate while earlier tasks are running or reported
- **THEN** their saved delivery, briefs and ownership remain unchanged and later review, land, relaunch and hand-over do not substitute the current project kind

### Requirement: Internal repair-space titles follow directory spelling

Crew SHALL derive fresh internal repair-space display names using the same repository-directory rule as normal workers, preserving case and dots. A core-named source SHALL request core rather than a hardcoded crew title. This SHALL NOT change task project, placement IDs, terminal ownership or inherited saved names.

#### Scenario: Internal repair runs from a core repository

- **WHEN** a new per-project crew:self repair is allocated from a repository named core without an eligible occupied repair space
- **THEN** Crew requests display name core while retaining the internal repair identity, and later replacements retain the saved name

### Requirement: Project listing avoids serial network latency

Crew SHALL resolve independent projects concurrently with bounded fan-out, preserving registry order and the project-kinds v1 response and refusal contracts. Under normal remote latency, an eight-project listing SHALL complete in a few seconds rather than accumulating every project's network delay. Listing SHALL NOT weaken live published-default admission checks or introduce persistent stale kind authority.

#### Scenario: Several automatic projects need remote inspection

- **WHEN** an initialized home lists eight projects whose remote HEAD reads each take approximately 1.7 seconds
- **THEN** independent reads overlap rather than running serially, the response preserves registration order and all v1 fields, and real-machine before/after elapsed times are recorded

#### Scenario: A project cannot be resolved

- **WHEN** a concurrent automatic project inspection fails or exceeds its existing operation budget
- **THEN** listing returns one structured nonzero kind-unavailable response rather than partial success, a guessed Plain kind or unhandled asynchronous output

#### Scenario: Tools or published instructions change before spawn

- **WHEN** a listing succeeds and the project's published delivery signals or available tools change before ship admission
- **THEN** admission inspects current inputs and does not reuse a listing's prior selection as authority

### Requirement: Published default selection ignores stale local aliases

Crew SHALL derive the published default branch and commit from the live remote HEAD advertisement for automatic listing and ship admission. A stale local origin/HEAD SHALL NOT select an old branch. An unresolvable published default SHALL retain the existing refusal and Git-state preservation contracts.

#### Scenario: The old default is deleted or retained

- **WHEN** local origin/HEAD names a previous default with different delivery signals and the remote advertises a new default, whether or not the old branch still exists
- **THEN** listing and the next ship use the advertised default's delivery kind and listing leaves the checkout, tracking refs, index and FETCH_HEAD unchanged

#### Scenario: One successful advertisement provides both values

- **WHEN** the remote HEAD advertisement contains a symbolic branch and commit
- **THEN** resolving that snapshot makes one ls-remote request, not separate network requests for the branch name and its commit

### Requirement: Task descriptions are not silently shortened by launchers

Crew SHALL preserve all task-description lines, blank lines and Unicode received through a supported invocation. It SHALL offer UTF-8 task-file input for shell-safe multiline admission. A known unsupported forwarding path SHALL refuse with a clear lossless-input alternative before creating a task, copy or terminal, rather than accept a shortened description.

#### Scenario: PowerShell supplies a multiline task

- **WHEN** the owner invokes spawn from PowerShell with a multiline here-string through the supported Windows launcher
- **THEN** every line reaches the task record and brief, or the invocation refuses before admission with a clear instruction for lossless input

#### Scenario: File input preserves task text

- **WHEN** the owner supplies a valid UTF-8 task file containing blank lines, quotes, Unicode and shell metacharacters
- **THEN** the complete description reaches the task record and brief without shell interpretation

#### Scenario: Task input is ambiguous or unreadable

- **WHEN** task-file input is missing, unreadable, empty or combined with positional task text
- **THEN** Crew refuses before creating a task, copy or terminal and leaves existing positional single-line invocations compatible

### Requirement: Finish settling does not monopolize placement

Crew SHALL allow unrelated foreground tell and spawn commands to progress while a reported worker is merely settling before finish. Terminal transitions and copy disposal SHALL retain placement ordering, generation fencing and existing safety checks. Brief contention SHALL receive bounded retry; a longer or unverifiable transition SHALL refuse safely without stealing the lock or reporting false success.

#### Scenario: A reported worker is still finishing its last turn

- **WHEN** finish waits for that worker to become idle and an unrelated tell or spawn runs concurrently
- **THEN** the settling wait does not hold the home-wide placement gate and the unrelated command can proceed without waiting for the full settling interval

#### Scenario: The worker changes during the settling wait

- **WHEN** a tell, relaunch, report or cancellation changes the finishing task before finish reacquires placement authority
- **THEN** finish revalidates current state and terminal generation before any stop, close or copy-return action and never overwrites the newer work

#### Scenario: Cleanup and admission overlap

- **WHEN** a terminal transition or copy-return safety check runs while another admission waits
- **THEN** admission cannot observe a false empty space, start a cancelled generation or authorize reuse before safe closure, and unknown evidence retains the copy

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

### Requirement: CI results wake automatic waits without certifying readiness

For automatic ships, wait SHALL expose changed check-run and legacy-status results for the verified current PR head. Unavailable, empty or unknown evidence SHALL NOT certify required checks green. CI observation SHALL not send rework or delay review. Manual-mode reported wait SHALL retain its no-CI-read contract.

#### Scenario: CI changes while a reviewer works

- **WHEN** an automatic ship's current-head CI changes from pending to a completed result
- **THEN** wait names the ship, head and check/status result without stopping the reviewer or author

#### Scenario: Head moves or evidence is unavailable

- **WHEN** the PR advances during CI reads or a CI request is denied or malformed
- **THEN** wait does not publish the stale snapshot as current and unavailable evidence does not become green required checks

### Requirement: Wait returns the first relevant task event

Crew wait with multiple IDs SHALL return when any selected task reports, fails, stops, needs a person, or has a review or CI event, naming its task and head where applicable. --all SHALL preserve the old all-task terminal/report barrier while still processing automatic tasks. Durable event consumption SHALL survive wait restart without losing later events or repeating automatic actions. Timeout SHALL remain exit 124; needs-a-person SHALL remain exit 7.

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
