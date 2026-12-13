# Crew tidy: reduced design

Status: approved plan, reduced on 2026-12-13 by the owner's decision that **treehouse will not be changed** and that
this change must not depend on anything new from MyWorkflows PR 67. Everything here uses only what Crew, Git and the
installed `delivery` command already ship: `delivery start`, `delivery finish <worktree> [--force]` and
`delivery cleanup [--apply]`. No `delivery scratch`, lease, capability-discovery, branch, pool-trimming or
treehouse-reclaim interface is assumed. Ordered tasks: [tidy-tasks.md](tidy-tasks.md).

## Why

The owner's read-only survey found 740 task folders holding at least 452 GiB, mostly native builds, package
snapshots, dependencies, test output and clones. Crew itself caused this: every worker brief said "keep proof
pictures and scratch ... in your crew task folder". Closed copies also waited on empty `index.lock` files left by a
crash before the last boot, and one stray non-task folder under `tasks/` made every spawn fail.

## Outcomes

1. **Records-only task folders.** Worker briefs drop the old "Output exception". They say the task folder holds
   records only (report, Crew packets and a few named proof files), and that temporary files, comparison clones,
   builds, package snapshots and test output go in the copy's ignored `.artifacts/` folder: the scratch location the
   delivery workflow already defines and that Crew already discards as build output when it returns a copy. The
   coordinator rules say the same. No new environment variable or scratch provisioning.
2. **Size guard in status.** `crew status` measures each listed task's folder within a bounded budget (250 ms per
   task, 2 s per command, no link following, no content reads). JSON gains per-task
   `taskFolder: {bytes, files, complete, largest: [{name, bytes}], warning}`; a partial walk reports a lower bound
   (`complete: false`). Plain status prints one warning line for a task whose folder is at least 256 MiB, naming the
   three largest entries. Fleet view is unchanged. Monitoring never deletes anything.
3. **`crew tidy` prunes closed task folders to records.** Dry run by default; `--apply` (owner only) removes. Only
   tasks in state `closed` whose worker stop and terminal removal are confirmed are touched; other tasks, non-task
   folders and the coordinator folder are listed and left alone. Per root entry of a closed task folder:
   - kept as records: `task.json`, `brief.md`, `report.md`, `pull-request.md`, `evidence.json`,
     `selftest-progress.jsonl`, Crew `copy-`/`launch-`/`takeover-`/`fix-`/`review-`/`message-` packets, and every lock
     or lock candidate;
   - kept as evidence: pictures, logs, text, JSON, HTML and CSV files up to 16 MiB each and 64 MiB per task, and an
     `evidence/` folder within the same budget;
   - kept with a named reason, never removed: patches, diffs and Git bundles; anything named in `report.md`;
     a folder that contains a Git repository; evidence over the cap; anything that could not be fully inspected;
   - removed: every other file, folder or link (links are removed, never followed).
   Apply rechecks each task under its task lock, recomputes the plan from the current folder and reports, per task,
   what was removed and what was kept and why. Byte totals are estimated logical bytes of entries confirmed gone; a
   failure names the entry and error and leaves the rest for the next run. Each run re-lists every retained entry, so
   nothing is forgotten silently. `--task-folders` limits the run to this phase.
   It also lists `coordinator/.lavish` and `coordinator/kept` (size, files, oldest and newest), never deleting them.
4. **Delegate worktree cleanup to delivery, and tidy at session end.** For every registered project that uses the
   delivery workflow, `crew tidy` runs `delivery cleanup` from the project folder (or `delivery cleanup --apply`
   with `--apply`) and relays its output. Apply is skipped, with the preview shown and the reason named, while any
   task of that project still holds a copy, because `delivery cleanup` does not know which copies a worker still
   uses. A missing `delivery` command is reported and skipped. `crew end` runs `crew tidy --apply` before releasing
   the home; a failure there is reported and never keeps the home held. `crew start` prints one line when closed
   task folders hold non-record entries.
5. **Unblock returns and spawns.** Returning a copy removes an empty Git `index.lock` whose modification time is
   before the machine's last boot (no Git process can own it) and says so; a non-empty or newer lock still blocks.
   Worker-space occupancy ignores a folder under `tasks/` that has no `task.json`, with one warning; a present but
   invalid task record still refuses.

## Dropped from the approved plan

These needed a new treehouse or delivery capability, or were planned around one:

- Delivery-provisioned external scratch (`delivery scratch`, `DELIVERY_SCRATCH`, the 48-unit path budget): workers use
  the copy's `.artifacts/` instead.
- Lease reconciliation and reclaim of closed-held pool slots, and any treehouse return/expiry integration.
- Branch pruning, default-checkout fast-forward, pool trimming and idle-slot retention beyond what
  `delivery cleanup` does today.
- Versioned capability discovery, protected-owner previews and JSON result contracts from MyWorkflows PR 67.

Deferred to separate Crew work, to keep this change small: record archiving to `tasks-archive`, the durable
pending/attempt ledger with automatic escalation (each tidy run re-lists retained entries instead), the
`crew evidence add` command and configurable caps, and the size guard inside `crew wait`.

## Tests

Named gaps in `crew.test.mjs`: `tidy-brief-records`, `tidy-status-size`, `tidy-task-folder-prune`,
`tidy-delivery-cleanup`, `tidy-stale-index-lock`, `tidy-non-task-folder`. They use temporary homes, fake Core and a
fake `delivery`; nothing touches the real home. Run one with `node crew.test.mjs --gaps=<name>`.
