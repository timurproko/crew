# Coordinator event loop

## Review while the author continues

`crew review <id>` accepts working or reported project ships. Working review requires an
identity-verified open PR; it reviews the immutable pushed SHA, not dirty or unpublished
local work. Reported manual tasks retain local-head fallback when PR evidence is unavailable.
The reviewer has its own read-only copy. Fetching objects never fast-forwards or resets the
author's branch, index or FETCH_HEAD. CI never gates review launch.

Use `crew spawn <id> --project <name> --kind ship --auto-review "<task>"` to opt in.
The owning coordinator's wait observes new PR heads and implementation reports. Plan reports
remain plan-approval handoffs. One review runs per ship; while A is being reviewed, pushes
B then C coalesce to C. A's approval does not approve C. Repeated polls/restarts do not start
duplicate reviewers. An interrupted or failed reviewer remains recorded for ordinary guarded
recovery rather than creating an automatic retry storm. Manual review can deliberately repeat
a completed head; a concurrent request returns the current reviewer.

There is no background watcher: without an active wait, pushes are not observed. Keep wait
active and re-enter immediately after handling results while work remains. Non-owner wait
and status do not start reviewers. No command in this loop merges a PR or sends automatic
code-fix requests; the coordinator still combines CI failures and BLOCKING findings manually.
