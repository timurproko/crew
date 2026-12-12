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
Effective required-check evaluation and combined automatic fixes belong to follow-up part B.
Status never polls CI or runs this controller; fleet v1 remains unchanged.

## Context renewal

`crew config context-limit [positive-percent]` shows or owner-sets the persistent threshold,
using the existing metadata-preserving registry transaction. Absence means 100. Decimal
percentages must be finite and positive; malformed, zero, signed and exponential inputs
refuse without writes. The threshold is read when wait starts. Only usage **above** it
triggers renewal of a task still marked working; reported tasks use normal cleanup.

Evidence is deliberately conservative: the current live Core `status.msg`, a matching
`status.app` and a working/idle/done state, never `hc read` transcript text. Supported
synthetic wire fixtures live in `docs/fixtures/context-status.json`:

| Worker / Core app | Entire status message |
| --- | --- |
| a1 / a1 | `Context: 101% used` |
| pi / pi | `Context: 101% used` |
| claude / claude or claude-code | `Context window: 101% used` |

Decimals and SGR color codes are accepted. Quotes, extra prose, multiple lines, unsupported
apps and other controls remain unknown. Optional `status.at` (ISO date or epoch milliseconds)
must be within 60 seconds, at most five seconds in the future, and not predate the current
session. An undated live status message is Core's current observation, not historical
transcript evidence. Arbitrary custom footers and context error messages are not supported.
These fixtures are synthetic, not a claim that all installed renderers emit these formats.

Renewal is a separate lifecycle from quota failure/manual relaunch. Under the existing
placement/task ordering it validates current generation and nonce launch authority, exclusive
copy ownership, Git source/history/operations and locks. Dirty source requires positive
idle/done evidence immediately before stop; clean/unpublished commits may transfer while
busy. It rechecks Core and Git after installation/quota probes, then refreshes Core again after
the potentially slow Git inspection, immediately before cancellation. Dirty work may use
the idle exception only from that final observation; working, blocked and unknown transitions
never inherit a stale idle exception. It cancels old launch authority,
stops only the recorded worker, confirms it ended **before** removing its terminal, and
rechecks source and ownership again. New commits during stop are included; new dirt after
stopping a busy worker blocks. No reset, stash, clean or copy disposal occurs. An interrupted
or unconfirmed stop/start is durably blocked for a person, not automatically retried.

The durable takeover brief preserves the original task and canonical brief/report/task paths,
recorded (not freshly verified) PR facts, immutable reviewer head, local branch/HEAD, recent
commits, the full dirty-file inventory and canonical chronological coordinator follow-ups.
`crew tell` saves each full message and forwarded instruction in `coordinatorMessages` before
Core delivery; its receipt is pending, sent or unconfirmed. Newer instructions may supersede
the original assignment. Legacy follow-up counts without canonical text block renewal for a
person rather than silently losing approvals or changed requirements. A full saved task snapshot retains unknown optional
review/fix metadata and packet references without truncating canonical inputs. Missing and
potentially stale evidence is explicit. Long Unicode/quoted inputs stay in the packet;
the short launch instruction uses the existing lossless prompt transport. Approval evidence,
review target, placement, terminal history, pending obligations and round counters remain
unchanged. Only the same saved profile is rechecked and renewed; no fallback is consumed.

`contextRenewal` tracks whether the fresh session has since reported recognized usage at or
below the threshold. Another overflow without that healthy evidence, a new local HEAD or an
explicit assignment change needs a person, preventing immediate churn across wait restarts.
`handover` stores cause, state, usage/limit, generation, reason and brief; `contextRenewals`
records completed renewals separately from quota `fallbacks`. Default wait wakes once on
pending/completed events and uses the existing owner receipts to suppress unchanged events.
Blocked transitions return needs-a-person (exit 7). Child reviewer events name their parent,
reviewer and fixed head. `--all` prints events without satisfying its report barrier.
Non-owner inspection cannot consume owner receipts; no-fallback disables renewal and healthy
recovery writes. Full status reads recognized usage and saved facts without controlling work;
fleet adds no terminal reads or fields. Existing homes refresh the generated coordinator
rules at start. Ordinary network retry timing and quota recovery remain unchanged.

## Policy/content refusal escalation

A policy/content refusal is a human decision, never a provider-selection signal. The
current stopped terminal diagnostic is classified before generic quota/network recovery.
Supported synthetic examples include the reported Codex cybersecurity-risk diagnostic,
`content_policy_violation`, `content_filter`, explicit safety/content-policy rejection and
explicit inability to assist because of policy/safety. Only anchored current diagnostics
count: quoted/fenced examples and prose are excluded, newer network diagnostics supersede
older refusal lines, and working transcript text is ignored. Genuine permission/trust
questions take precedence and are never answered. A Core-blocked refusal escalates directly
without a notice.

The owning recovery-enabled wait reserves at most one notice before sending it to the same
worker. The notice asks the worker to preserve/report work, not to retry, disguise the
request, bypass policy or change providers. An existing continuation for the current stop
uses that allowance. Continued refusal after subsequent observation becomes durable
`policyRefusal.state: needs-person` and wait returns exit 7. A failed/unconfirmed send also
requires a person; it is not retried. Concurrent waits serialize the reservation/send, and
another wait or working flicker cannot reset it. While unresolved, the refusal prevents all
automatic quota, context, network or crashed-agent replacement, even if the screen changes.
The task's ordinary state remains working; the additive marker records the person-needed
condition without pretending the task reported or discarding its copy.

Refusal facts bind to terminal, relaunch generation and explicit assignment (`told`), keeping
provider, exact raw text, first text/time, latest observation and notice facts. Provider
identity comes only from the reported diagnostic or recorded launch, not quota-family
overrides. Unknown providers remain explicitly unknown; this is display evidence, not
permission to select another candidate. A person's explicit tell/relaunch can establish a
new assignment/generation; earlier facts stay retained, and later refusal records archive
prior generations in `policyRefusals`. Existing manual relaunch semantics are unchanged.
There is no new policyProvider profile field or provider-order preference.

Wait and plain status emit one task/provider/refusal line without shortening or rewriting
printable whitespace/prose. Control characters are visibly escaped for safe single-line
console output; full JSON retains the raw text verbatim. Full status includes `policyRefusal`
(with active/historical distinction), `policyRefusals` and `needsPerson`. It may read up to
40 lines from an unreported stopped task's current terminal, but does not send notices,
persist recovery actions, consume receipts or relaunch. Fleet v1 adds no reads or fields.
Non-owner and no-fallback waits may report a refusal immediately but cannot send/persist a
notice. Reported/completed workers use ordinary completion handling. Child reviewer refusal
lines name the parent, reviewer and fixed head through the existing wait result path.

No refusal escalation changes the assignment text, brief, report, working-copy files, saved
candidate policy, approval, fixed reviewer target, pending fix obligations or round budget.
It never kills/removes a terminal, allocates a copy or starts a replacement. Generated rules
require the coordinator to pass the refusal verbatim to the person and never relaunch on
another provider on its own; only the person decides on explicit manual relaunch.

The fake Core serializes complete world read-modify-write transactions (including get/read),
not just atomic file replacement, so concurrent fixture readers cannot undo a confirmed
kill/removal. This strengthens the fixture without weakening production stop guards.
