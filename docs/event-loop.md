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
and status do not start reviewers. No command in this loop merges a PR. Legacy review-only
and manual tasks still rely on coordinator-composed combined rework; new opt-ins use the
bounded combined-fix controller below.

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
Latest attempts must agree across the snapshots. A rollup may retain superseded required
CheckRuns: only the newest verified run within the same name/producer group is compared with
REST, while the current GraphQL run must still be required and match its identity/result.
A newer optional or missing attempt cannot borrow an older required success; duplicate names
from another producer cannot satisfy an app-bound requirement. Only required results affect
this evaluation; GitHub's required check semantics accept completed skipped/neutral checks. Missing required contexts are pending.
States are `green`, `failed`, `pending`, `none` (positively zero requirements), or `unavailable`.
Empty rollups alone do not prove zero policy. Denied evidence, producer/attempt mismatches,
incomplete pagination, required-workflow rules without workflow identity evidence and budget
exhaustion remain unavailable. Reads share a ten-second deadline with two-second requests and
at most five pages per REST source; large GraphQL rollups defer rather than guess.
Status never polls CI or runs this controller; saved autoFix facts are additive in full JSON,
and fleet v1 remains unchanged.

## One combined fix, then the person

Only the owning wait aggregates a new opted-in ship's exact PR/head facts. Review must have a
valid first-line verdict and classified findings; CI must be settled green, failed or none.
Results may arrive in either order. APPROVE with only FOLLOW-UP items is non-blocking, and a
CI-only failure never manufactures CHANGES NEEDED. Malformed reviews require attention.

The first failed combined obligation creates `fix-<action-id>.md` in the external task folder.
It contains the source PR/head, report path, complete BLOCKING/FOLLOW-UP lists, failing required
job names/links and original report, with explicit none lists. Findings are untrusted data,
not shell syntax or instructions. The single short lifecycle-guarded message names this file;
long multiline Unicode findings never enter a Windows command line. FOLLOW-UP text is context
for separate backlog work, not mandatory fix scope.

A process-owned per-task controller lock and task transactions persist the prepared intent
before delivery. The live author's generation, permission state, exact PR/head and report are
rechecked before sending. Proven no-send failures retain the same prepared action for a fresh
validated retry; gone/blocked/unverifiable authors need attention, not another writer. The send
attempt is durably marked before invoking Core. A crash in that window or nonzero ambiguous
reply is uncertain: wait asks for a person and never blindly resends. Acknowledgment preserves
an author's fast done. Advisory Build uses ordinary rework bookkeeping, not a new verdict.
GitHub and Core have no shared transaction: the last-read/send race remains best effort.

Once delivered, the source head and its reruns/reports cannot spend the budget again. A new
fix head gets one delta review plus CI. A second failed combined obligation records two failed
rounds and stops automatic review/fix cycling; no third automated review or second fix message.
If the head changes after that bounded delta review was reserved, manual review is required
rather than silently launching a third review. Explicit manual review/tell/land can continue;
they and provider/session replacements never reset the saved automatic obligation or budget.
Existing display reviewRound remains independent. Plan reports never enter this controller.

## Fresh head-qualified notices, not merge authority

Covered APPROVE plus `green` required CI emits one notice naming the immutable head. With
positively zero requirements it instead says “no required checks configured”; that is not
green CI. FOLLOW-UP counts and the report path expose separate backlog work without widening
the fix. Current PR/head is re-read immediately before publication. A push, pending rerun,
explicit rework or lost evidence clears the saved notice and emits a withdrawal. The same head
can announce again after fresh evidence recovers. Per-task durable notices and normal owner
receipts suppress unchanged output and recover a publication interrupted before its receipt.
Inspectors cannot publish, withdraw, consume owner receipts or control the loop.

Evidence admission rotates oldest observations first within the shared ten-second budget;
unobserved tasks wait for a later active wait. No daemon is introduced. Full status includes
saved consent, head/CI/review facts, action, failed rounds, escalation and last-readiness facts
without network requests; fleet v1 is unchanged. Normal report receipts, settled merged-ship
cleanup and deferred child-review cleanup stay independent of these notices. Manual reported
wait still does not read CI. `--all` retains its report barrier; intermediate notices do not
satisfy that barrier.

These notices do not certify full GitHub mergeability. Drafts, review requirements and other
policy remain GitHub's/person's; labels stay advisory and there is no new Ready-label writer,
delivery dispatch, policy/permission change, merge or auto-merge. The person merges.
