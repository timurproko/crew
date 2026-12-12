# Coordinator event loop

## Review while the author continues

`crew review <id>` accepts working or reported project ships. Working review requires an
identity-verified open PR; it reviews the immutable pushed SHA, not dirty or unpublished
local work. Reported manual tasks retain local-head fallback when PR evidence is unavailable.
The reviewer has its own read-only copy. Fetching objects never fast-forwards or resets the
author's branch, index or FETCH_HEAD. CI never gates review launch.

Use `crew spawn <id> --project <name> --kind ship --auto-review "<task>"` to opt in.
The owning coordinator's wait observes new PR heads and implementation reports. Plan reports
remain plan-approval handoffs. Reopening an unchanged plan does not schedule an implementation
review; its reported head is remembered until a new push. Legacy plan records without that
head wait conservatively for an implementation report. One review runs per ship; while A is being reviewed, pushes
B then C coalesce to C. A's approval does not approve C. Repeated polls/restarts do not start
duplicate reviewers. A reviewer still in its final working turn also prevents overlap. An
unreadable current PR head leaves approval stale rather than substituting the author's local
branch as freshness proof. An interrupted or failed reviewer remains recorded for ordinary guarded
recovery rather than creating an automatic retry storm. Manual review can deliberately repeat
a completed head; a concurrent request returns the current reviewer.

There is no background watcher: without an active wait, pushes are not observed. Keep wait
active and re-enter immediately after handling results while work remains. Non-owner wait
and status do not start reviewers. No command in this loop merges a PR or sends automatic
code-fix requests; the coordinator still combines CI failures and BLOCKING findings manually.

## Wait returns any event

Before this change, `crew wait a b` waited until **both** tasks settled or the timeout expired,
then printed their reports. A first report could therefore sit unseen. Default wait now returns
on any selected report, failure, person-needed, child review result or automatic CI result,
naming its task and immutable head when known. Child reviewers use the normal quota/idle/error
recovery path even when only their ship ID was requested. Questions or malformed reviewer
reports require attention; they are not automatic approvals or automatic reviewer retries.

`crew wait a b --all` keeps the previous all-task report/terminal barrier. Intermediate review
or CI observations do not satisfy that barrier. Timeout remains exit 124; needing a person is
exit 7; a successful event does not call unrelated working tasks timed out. Duplicate IDs are
collapsed. The default timeout remains 30 minutes.

Automatic reports and child-review results have per-source owner receipts, written after
printing. Re-entering wait does not repeat those unchanged events, including after normal
reviewer cleanup. Consuming a verdict does not consume its cleanup obligation: owning waits
retry guarded finish of delivered child reviewers on entry and periodic checks, even after
their final busy turn ends. Busy, blocked or unverifiable reviewers stay protected; their
verdict is not printed again merely to retry cleanup. Guarded merged-ship finish also runs
for settled ships, including an already-satisfied default wait or --all, without waiting
for unrelated tasks to report. Manual reported tasks remain immediately readable. Non-owner waits have
independent ephemeral observations and cannot consume the owner's receipts, start reviewers
or send recovery messages. A crash between printing and receipt publication may repeat an
event, but does not repeat a reviewer launch. No append-only event history is introduced.

For automatic ships only, wait reads check runs and commit statuses for the verified exact PR
head, then rechecks the head. Changed names/results/links wake wait; unknown or empty evidence
is unavailable. Reads allow two seconds per GitHub request inside a ten-second evidence budget;
pagination stops after five pages per source and reports unavailable if incomplete. CI rows
are observations, **not required-check readiness**: even all-success output is not merge proof.
New opt-ins additionally save `autoFix.enabled=true`; older auto-review records stay review-only
without migration. Their required-CI reader uses project-account-aware GraphQL requiredness and
classic producer bindings plus effective branch rules, exact-head check runs and legacy statuses.
Latest attempts must agree across the snapshots; duplicate names from another producer cannot
satisfy an app-bound requirement. Only required results affect this evaluation; GitHub's required
check semantics accept completed skipped/neutral checks. Missing required contexts are pending.
States are `green`, `failed`, `pending`, `none` (positively zero requirements), or `unavailable`.
Empty rollups alone do not prove zero policy. Denied evidence, producer/attempt mismatches,
incomplete pagination, required-workflow rules without workflow identity evidence and budget
exhaustion remain unavailable. Reads share a ten-second deadline with two-second requests and
at most five pages per REST source; large GraphQL rollups defer rather than guess.
Status never polls CI or runs this controller; saved autoFix facts are additive in full JSON,
and fleet v1 remains unchanged.
