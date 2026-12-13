# Cross-cutting plan gate: CLEANUP NEVER FAILS SILENTLY

PLAN ONLY, part of PR 46's single outcome. This applies to every cleanup phase, including records-only pruning, existing finish/return paths and delegated workflow maintenance. It does not authorize implementation, live cleanup, force escalation or edits outside the existing Crew allowlist. The first implementation task group remains TASK FOLDERS HOLD RECORDS ONLY.

## 1. Three outcomes, with no silent skip or success-shaped failure

Every considered cleanup resource ends in exactly one normalized result:

- **removed**: verified disposition of the exact target/generation. Include a disposition such as `deleted`, `returned`, `already-absent`, `receipt-cleared-superseded` or `registration-pruned`. Returning a pooled slot is not deleting it; clearing an obsolete receipt is not deleting the newer tenant's copy. Known removed bytes are counted only for actually removed entries, never an available slot or a still-held empty directory.
- **kept**: name the target, stable reason code, human reason, proof/liveness/uniqueness facts, size/age and next step. Examples: foreign terminal address, explicit keep marker, dirty files, private commit, alive/unknown owner, unverified retained PR head, warm reserve, open-reference pin, evidence-over-cap. “Skipped” without reason is forbidden.
- **failed**: name target and exact sanitized error/probe/operation (including subprocess exit/timeout/IO code), what may already have completed, uncertainty and next step. Operational inability to inspect is not a clean/absent result. An unsupported required safe-return capability is a named dependency blocker, not implicit success.

Each actual kept/failed action is enrolled in durable pending state before command completion. Dry-run has the same **predicted** outcomes and a read-only overlay of would-be pending entries; it never mutates the ledger to satisfy durability. Preview is not an attempted deletion: label its predicted removed actions `would remove`, with zero actual counters. A purely inapplicable phase/no candidates is a named no-op in the phase report, not a fictional pending resource. If a candidate was considered and retained, it must have a reason and durable entry during an owning mutating command.

Do not extend this resource-retention ledger to unrelated advisory label/quota/provider operations. Persistent allocation-mode refusal does belong: a failed pool probe must not silently create a plain copy. Non-owning inspection cannot mutate task ownership, retry cleanup or override keep decisions.

## 2. Durable pending ledger and crash recovery

Proposed location: `<home>/state/cleanup-pending.json`, version 1, plus immutable per-item notice/attempt receipts under `state/cleanup-notices/` and `state/cleanup-attempts/`. Nothing essential lives only in a task folder, process map, sweep fingerprint cache or console line; archiving a task cannot hide it. Reuse existing atomic JSON replacement/Windows sharing retry and process-owned lock primitives; add a separate ledger lock and keep existing placement -> task lifecycle ordering. No registry lock spans network/deletion.

One item per canonical **resource/action/ownership generation**, not one per historical task using a pool path. Fields:

```json
{
  "id": "stable-item-id",
  "kind": "copy",
  "project": "demo",
  "taskIds": ["alpha"],
  "target": "C:/Users/me/.treehouse/demo-hash/4/demo",
  "identity": { "commonDir":"D:/Git/demo/.git", "taskGeneration":"generation", "leaseId":"lease-id", "head":"verified-oid" },
  "action": "return",
  "outcome": "kept",
  "code": "foreign-terminal",
  "reason": "terminal t12 still holds this copy",
  "error": null,
  "logicalBytes": null,
  "observedBytes": 1048576,
  "sizeComplete": false,
  "firstSeen": "2026-12-13T14:00:00.000Z",
  "lastSeen": "2026-12-13T14:00:00.000Z",
  "lastAttempt": null,
  "attempts": 0,
  "eligibleRetries": 0,
  "uniqueness": "unknown",
  "ownerState": "alive",
  "stage": "pending",
  "nextAction": "recheck holder without closing a foreign terminal",
  "command": "one exact quoted Git Bash command",
  "noticeId": null,
  "noticeAt": null
}
```

Real serialized commands use fully resolved/quoted paths and validated IDs, not this placeholder. Add `lastError`, `partialDisposal`, evidence/proof timestamps, original accepted return snapshot reference and durable attempt intent as needed. `firstSeen` is stable across changed reasons/restarts; `lastSeen` is observation, not an attempt or a reset of age. Source records still own `copyToReturn` and exact lease authority; the ledger indexes their cleanup, not new independent discard permission. Item ID and proof identity fence later leases/recreated paths/branch reuse. Do not copy tokens or raw child environments into reasons/journals.

Persist an attempt intent **before** mutation. Publish removed/kept/failed and completion evidence afterward. An interruption leaves intent/pending, and next command verifies actual target and generation: already gone can resolve with zero newly freed bytes; a partial scratch/long-path removal resumes only its journaled target; a reused slot resolves only the old receipt with `receipt-cleared-superseded` and touches no data. Record a resolved tombstone, retain it 30 days for audit, and compact metadata only after proof and atomic publication. Item history cannot be lost because its task archived or its returned copy disappeared.

Bootstrap from existing `copyToReturn`, closed-held lease facts and known failed/kept cleanup receipts, then merge verified workflow `items`/errors by resource identity. Preserve a trustworthy prior pending `since`/failure timestamp for the **same proved generation** so migration does not make old debt seven days younger; otherwise use first observation and expose resource/closure age separately. Invalid/future/unverifiable times are unknown, not zero-age or automatic-discard permission. Dedupe aliases and multiple task references, but retain every affected task ID. A ledger missing/corrupt on startup is **failed: pending-ledger-unreadable**, not an empty list; rebuild conservative candidates from authoritative task/workflow state and existing attempt receipts only, never infer previous notices/attempt counts or invent deletion permission. Preserve the corrupt file for inspection.

If pending state cannot be durably written, print the exact ledger path/error on stderr, mark the command partial/failed and do not start an unjournaled deletion. Continue read-only inventory of unrelated phases, but inability to account durably is not permission to delete and hope. If completion write fails after a delete, retain the already-durable intent, report outcome-unconfirmed and reconcile next time. Lock/contention is a named kept/failed item, not an exception swallowed by the sweep. Unexpected defects retain existing exit-70 crash reporting **and** expose any in-flight attempt.

## 3. Automatic retry and bounded escalation

**Retry triggers:** every owning `crew start`, every `crew finish` (including idempotent finish and a refused own-target finish), and cleanup's apply run (`crew tidy --apply`, `crew end`'s apply). Recheck the pending list first/alongside new candidates; use a finally path so an earlier own-task refusal does not suppress unrelated pending work. Do not mask the command's original refusal/exit. `crew tidy` without apply and passive status only preview/read; no deletion in an inspector/dry run.

Explicit scopes never broaden: task-folders apply retries only matching record/payload obligations, and pending-ID apply only that item; out-of-scope pending rows stay visible as scope-deferred for a later eligible trigger, without fake attempt counts. A focused task-folder cleanup must never secretly sweep branches or pools.

Start's previous “offer only” rule is narrowed: **newly discovered tidy permissions are offered**, but an already-requested durable pending action is automatically retried after fresh authority checks. This is not permission to cancel unfinished work. A pending explicit finish intent is generation-bound; a new report/tell/relaunch/working turn can supersede it. Never return an open task just because it has an old pending item, never close a foreign terminal and never inherit historic force. Frozen/alive/unknown processes, unique work and explicit keep markers remain protective on every retry.

A fresh owner/process/source/lease/path/record-capability proof is mandatory each run; unknown is not disposable. For workflow resources retry through the agreed workflow safe reclaim/cleanup contract, not raw treehouse, lease-file edits or Crew branch deletion. Unsupported tool/protocol/permission is durable and visible, not silently forgotten. Retry typed operations only: a branch item cannot become permission for an entire repository-wide destructive sweep; delegate repository cleanup only after its full protection contract is revalidated.

Preserve fair bounded progress: admit items oldest-last-attempt first with rotating ties, using the existing ten-second admission budget plus per-action finite limits. An admitted item completes its safety checks even if the admission budget expires. Every not-admitted item reports `kept: retry-budget-deferred` with next trigger and remains queued; do not increment its actual-attempt count. A cache/fingerprint match can avoid redundant expensive enumeration **within a command**, but may not suppress a due retry, age check or escalation across invocations. Expired budgets and failed/held cache rows cannot strand an item forever. A same-target already-processed item is linked to that command's recorded outcome, not counted/retried twice.

**Stated thresholds (proposed defaults):** escalate after **3 eligible automatic retries OR 7 days since firstSeen**, whichever first. Maintain actual attempt count separately from read-only observations, child retries and budget deferrals. Age still triggers for a continuously protected/unknown item that never qualifies for a destructive attempt. Suggested home settings: `cleanupRetryLimit=3`, `cleanupEscalateDays=7`; show/set with `crew config cleanup-retry-limit [N]` and `crew config cleanup-escalate-days [N]`. Getters are read-only; setters are owner-only atomic registry edits preserving all other metadata. Validate positive safe integers, never coerce malformed policy into unsafe values.

At that boundary perform one final fresh classification:

1. **Positively duplicated/disposable, no live or unknown user, exact ownership and all platform guards supported:** remove/return it **on that run**, using the same long-path-safe/quarantine or workflow atomic conditional no-kill mechanism. An old accepted-snapshot difference caused solely by proved generated duplicate output can be refreshed under the new proof and exact same generation; age alone cannot refresh it. Do not leave a proven safe item waiting for manual force. Eligible items may already be cleaned before the threshold; this is a bounded service guarantee, not a delay.
2. **Unique, unknown, explicitly preserved or policy-retained material:** retain it and promote to `needs-person` once for that stable identity. Name exact path, bytes/age, private commit/files or protection, and **one exact safe next command**. Continue fresh non-destructive safety reevaluation on later triggers and clean automatically if it becomes proved disposable; do not silently reset the retry/age counter or hide it after notification. Explicit KEEP, over-cap evidence, coordinator kept patches and warm-reserve policy are not overridden just because their bytes are duplicated. The finite outcome is human ownership of the unresolved decision, not an endless invisible retry-only state.
3. **Proved disposable but removal still blocked by IO, unavailable atomic-safe helper, permissions, held file/lock or an unknown outcome:** mark **failed**, promote to `needs-person` with the exact error and command. Do not claim a finite retry count can overcome OS permissions or an active handle, and never broaden to force/reset/delete-other-path/kill-process. Keep the durable failure visible and automatically retry safe verification/removal on subsequent allowed runs after the cause changes. Physical deletion cannot be guaranteed against a refusing filesystem; finite escalation and a visible owner are guaranteed.

Examples of exact safe commands generated from verified facts: a unique commit gets `git show --stat <verified-sha>` from that exact copy, tracked work gets `git status --short`/`git diff --stat` there, a closed held copy can use a non-forced `crew finish <actual-id>` after the named holder is released. Every needs-person item also has **`crew tidy --pending <actual-item-id>`**, a read-only one-item explanation containing safe preservation/inspection steps and current facts; `--apply` retries only that resource with all guards, never acts as discard consent. Proposed CLI: `crew tidy --pending <id> [--apply]` is mutually exclusive with task-folders scope. It must not recommend blanket `--force` as a fix for unique work, a live holder or missing proof. Commands are one fully quoted Git Bash line starting with `cd <absolute-path> && ...`, contain no token/secret, and are not executed automatically.

One durable `noticeId` per item/escalation identity points to a complete immutable human-readable notice (reason, age/size, exact command). Keep it in ledger/start/status until resolved; do not spam a new escalation every invocation. Use saved delivery receipt to avoid routine repeated banners, not suppress the pending row. Atomic exactly-once stdout delivery across a crash is impossible: preserve prepared notice/receipt, show unconfirmed delivery as such rather than manufacture acknowledgment, and use the same notice ID on any required redelivery. A changed target/generation or genuinely new unique finding may create a new notice; merely changing wall time does not.

## 4. Where the person sees it

Cleanup report, **crew start**, and plain/full **crew status** show the durable pending list without requiring `--all`: one header with count, known logical bytes, unknown count and oldest age, followed by each pending target with task/project, outcome/reason, bytes or >=lower bound/unknown, age, retry count, stage and next command/notice link. Group same-target facts, not unrelated hidden targets. New full JSON `cleanupPending:{version:1,items,summary}` carries the same records/facts; minimal fleet v1 remains unchanged. This ledger is small metadata, not another recursive scan of 4.2 million files; use last measured size with timestamp/completeness and label stale values.

Warn when **known pending logical bytes >=1 GiB OR oldest item >=7 days** (proposed home `cleanupWarnMiB=1024`, `cleanupWarnDays=7`, getter/owner setters `crew config cleanup-warn-mib [N]` and `crew config cleanup-warn-days [N]` with the same positive-safe-integer/registry contract). Unknown/partial sizes never imply zero; expose unknown counts and lower bounds. Intentional retained reserve/evidence/coordinator records are shown as policy-retained separately from reclaimable/failed totals, with the same age visibility and no deletion from warning pressure. Warning/escalation thresholds are checked even on a cache hit and even when this command's retry budget is exhausted. Header size is logical/approximate, never promised free disk space.

The new pending-status projection and non-owner views never perform cleanup/renewal/messages or consume the owner's notices; they display durable state plus labeled observations. Existing owner-status automatic merged-task finish retains its separately established authority: if it actually attempts cleanup, that existing path must journal its typed outcome too. This is not a new pending-retry scheduler in status. Owner start may retry pending work before its display; print the post-reconciliation remaining list and resolved counts, not obsolete keep reasons. JSON diagnostics stay stderr. Evidence/record retention remains readable after archival, and notification receipt does not suppress future retry eligibility.

## 5. Existing skip/keep paths: exact outcome mapping

Anchors refer to Crew source snapshot c1b318abc7fc1a3eda2c7ca161808e9a2c281e9f. These are grouped by all distinct cleanup-related exit classes, not unrelated advisory operations. Each kept/failed candidate enrolls/updates the durable item in an owning actual run. Removed/no-longer-applicable rows close **only that action/receipt**, not someone else's resource.

| Existing function / path | Required outcome and pending behavior |
| --- | --- |
| `returnWaitingCopies`: `skip` task already handled by this finish | Link to that same command's explicit removed/kept/failed result; no duplicate attempt/count and no silent omitted outcome. |
| `returnWaitingCopies`: shared folder has unfinished task; historical duplicates grouped | **kept active-generation** naming current task/lease; deduplicate identity/task IDs; retry only after fresh ownership change, never act for an old tenant. |
| `slotReuser` / `voidReusedSlot` / `voidReusedSlots`: later task owns same slot | **removed receipt-cleared-superseded** for stale receipt, zero data freed; preserve newer owner and resolve old pending action only. |
| `returnWaitingCopies`: no waiting copies / no groups | Named no-op phase; no fabricated pending target. Existing ledger obligations of other kinds still run/display. |
| `returnWaitingCopies`: failed Core inventory | **failed core-inventory-unavailable**, each affected candidate named/enrolled, not just an aggregate console line. |
| `returnWaitingCopies`: sweep budget before/after admitted item | Unadmitted **kept retry-budget-deferred**, retain fair cursor and old age; admitted result completes and records independently. No observation counted as a removal attempt. |
| `returnWaitingCopies`: existing index lock | **kept git-index-lock** with exact path and age/emptiness/boot/process proof reasons; safe recovery only under full gate; operational probe errors are failed. |
| `returnWaitingCopies`: null/incomplete snapshot, unreadable refs/history | **failed inspection-unavailable** with actual budget/IO/Git error; preserve original receipt; retry, escalate unknown not disposable. |
| `returnWaitingCopies`: fingerprint unchanged, cached `held` or cached line | Reuse display facts only within command; **kept same named reason** remains durable; due next-run retry/threshold cannot be skipped by fingerprint. |
| `returnWaitingCopies`: `held++` summary, no individual line | **kept foreign-holder** per actual copy and terminal address; size/age/counter in pending view, aggregate never replaces named details. |
| `returnWaitingCopies`: catches `Refusal`; failed cache not saved | Persist normalized **kept** for safety refusal or **failed** for probe/IO/tool error before continuing; exceptions no longer vanish from durable work. |
| `returnWaiting`/`finishTask`: current task no longer closed/pending, generation changed, already closed without receipt | **removed already-settled/superseded-receipt** only when authoritative transition proves it; otherwise **kept changed-generation**. No second disposal; pending child folder/branch/terminal obligations survive separately. |
| `tryReturnWaiting`: `proof.why` (unpublished/uncovered head, origin proof failure) | **kept private-or-unverified-history**, identify commits/evidence; transport failure **failed publication-read**. No age-based permission; at threshold human notice with safe exact command. |
| `tryReturnWaiting`: copy path absent / Git prune/drop-branch fails | Copy **removed already-absent**, zero newly freed; registration/branch operation is its own removed/kept/failed item, never silently lost after copy success. |
| `otherTerminalsIn`/`tryReturnWaiting`: holders null or nonempty | Null **failed core-holder-read**; live foreign **kept foreign-holder** with names (including opened-here/moved-away context). Never terminate foreign holder after a retry threshold. |
| `checkWaitingCopy`: missing/old/incomplete baseline, file stat/history failure | **failed baseline-or-inspection-unavailable**; no inferred unseen-discard authority; original accepted history retained and needs-person on limit. |
| `checkWaitingCopy`: newly changed files/ignored-root fingerprints | **kept changed-contents** with paths; fresh duplicate-output proof may later authorize only that output, never automatically accept new source/commits. |
| `checkWaitingCopy`: new KEEP / Git operations/worktree lock / new orphan commit | **kept explicit-keep**, **kept git-operation**, or **kept unique-commit**; name marker/operation/SHA. Threshold raises a notice, not force deletion or operation cancellation. |
| `retryWaitingTerminal`/`removeStoppedTerminal`/`removeOneStoppedTerminal`: busy/unconfirmed stop/kill/rm or Core silent | **kept live-owned-worker** or **failed terminal-cleanup-unconfirmed** per address; preserve authority/receipt. Confirmed terminal removal is its own removed result, not proof copy can go. |
| `returnCopy`: lock / changed protected work before or after scratch / ignored list unavailable | **kept protected-change/lock** or **failed scratch-inspection**; post-clean changes retain original baseline and partial-disposal facts. |
| `returnCopy`: `git clean` fails/partial cleanup | **failed scratch-removal** with Git/error/known removed entries; journal/receipt durable, unknown bytes not counted; future long-path-safe retry only exact approved roots. |
| `releaseCopy` delivery branch: tool missing, six retries exhausted, refused/nonzero, unconfirmed output | **kept tool-unavailable** or **failed delivery-return** with exact tool/error/lease; bounded conditional retry, no raw/path-only force fallback. Continue to show after next commands. |
| `releaseCopy`: delivery says already-available | **removed returned/already-available** only after exact lease/task identity proof; external scratch/branch/empty-directory failures remain independent items. |
| `releaseCopy` legacy treehouse: missing tool/nonzero/existing path | **kept legacy-return-unavailable** or **failed legacy-return**; migrate only with trusted exact identity and safe workflow support, never `return --all`. |
| `releaseCopy` plain Git removal: eight attempts, swallowed `fs.rmSync` exception | Catch and preserve exact ENAMETOOLONG/EPERM/EBUSY/etc as **failed plain-copy-removal**, use contained long-path helper; no generic swallowed catch. Branch/task source remains intact if not disposed. |
| `releaseCopy`: empty folder still held, currently `ok:true,released:false` | **kept empty-folder-held** with zero removed bytes, separate durable residual-folder item; **do not** clear all cleanup debt or claim the directory removed. Safe parent metadata may resolve independently. |
| `dropMergedBranch`: missing/non-ship/project, no local tip | Named inapplicable/already-absent no-op; resolve only branch target already absent. No pending item for a branch never selected. |
| `dropMergedBranch`: no merged proof, GH/SSH/ref timeout, branch delete fails, currently returns empty string | **kept branch-unverified/private/checked-out** or **failed branch-read/delete** per exact case; register delegated workflow branch action after copy return. No silent `''` for a selected undeleted branch. |
| `indexLockReason` catch / `gitStatus` null / `historyOf` incomplete / `commitsOnlyInCopy` unreadable | Return structured **failed metadata/status/history-read** (not absent/clean); named error surfaces in caller outcome/pending. Keep these functions non-destructive. |
| `buildOutputProof`/`closedPrScratch` null for absent roots/no exemption vs verification failure | First is named **kept ordinary-source-policy** if retained candidate exists; second **kept unverified-proof** or failed actual read. Do not silently treat null as published/empty; normal noncandidate remains inapplicable no-op. |
| `cmdFinish`/`finishTask`: initial/settling generation mismatch, protected work/KEEP/operation/busy/preparation refusal before closure | **kept** with exact reason and generation-bound explicit finish intent; operational query errors **failed**. Preserve live task; finally service unrelated pending items instead of skipping sweep on early refusal. |
| `finishTask`: after stop, new owned terminal/late launch, holder/change/return failure | Record each terminal/copy result plus durable copyToReturn; **kept/failed** with original baseline. Released parts resolve only themselves; source/terminal side effects cannot be hidden behind “finished”. |
| `automaticFinishGuard`/`autoFinishTask`/`autoFinishShips`: crew.keep, still-working/blocked, malformed verdict, no/open/closed-unmerged PR, copy/history/source not verified | If an actual resource/automatic cleanup candidate is retained, **kept policy/live/PR/proof** or **failed evidence-read** with per-task durable reason. Active tasks are policy-retained watchers, never implicit cancellation. Unrelated ordinary open work never selected for cleanup is inapplicable, not a fabricated failure. |
| `cmdStart`/`cmdEnd`/`cmdFinish`: old retry-only start path, end only releases home, earlier finish refusal skips sweep | Add pending service at all owner triggers; each pending item reports removed/kept/failed. Owner release still happens safely on operational end failure; no cleanup debt dropped with owner file. |
| `launchWorker`: `toolPath('delivery')` absent leads plain Git path; workflow pool probe failed in dependency | Workflow-managed task **failed allocation-policy-unavailable** before any forbidden plain allocation; no fallback. Truly configured plain non-workflow allocation is a named policy choice/no-op for pool phase, not failure. Upstream pool-mode/probe failures relay exact error into pending phase record when cleanup/admission repair is owed. |
| Proposed task-folder prune/archive/classifier/coordinator policy | Each non-record candidate, over-cap evidence, IO/reference/collision/link refusal and coordinator kept asset has the same typed outcome/pending/notice rules; record archive move is not removal bytes. Positive non-task-folder absence remains named ignored-nontask keep, never delete it for age. |
| Workflow cleanup v1/v2 `items` keeps/errors, unsupported/old schema, safe-return unavailable, leased/dirty/unverified slots/default/branches/scratch | Merge every named item/error into pending with original provider reason, identity and size/age; unknown protocol is **failed/kept dependency-unavailable**, not zero work. Retry via safe workflow API, not Crew reimplementation; warm reserve retains explicit policy. |

## 6. Implementation anchors and named tests

`crew.mjs` additions: `normalizeCleanupOutcome`, `cleanupResourceId`, `readCleanupPending`, `recordCleanupOutcome`, `beginCleanupAttempt`, `resolveCleanupPending`, `retryCleanupPending`, `cleanupPendingSummary`, `cleanupEscalation`, `cleanupRemediationCommand`, `publishCleanupNotice`, `cmdPendingTidy`; reuse owned-process/atomic-write locks. Modify `returnWaitingCopies`, `returnWaiting`, `tryReturnWaiting`, `retryWaitingTerminal`, `returnCopy`, `releaseCopy`, `dropMergedBranch`, metadata/proof helpers, `cmdFinish`/`finishTask`, `cmdStart`/`cmdEnd`/`cmdStatus`, `autoFinishShips`, workflow adapter and task-folder/archive cleanup. Phase implementations return structured results to a common sink rather than printing-and-forgetting. Preserve machine-readable stderr/stdout separation and fleet contract.

Tests in `crew.test.mjs`, isolated fake Core/GitHub/workflow and disposable repositories:

- `tidy-cleanup-outcomes`: every selected path in the mapping table has one removed/kept/failed outcome and a named reason/error; partial success and empty-held-folder never masquerade as removal.
- `tidy-pending-durability`: kept/failed survive restart, archive, returned copy, alias/shared-slot dedup; atomic write/lock/error and corrupt ledger are visible, no unjournaled deletion; post-delete completion-write failure retains reconcilable intent.
- `tidy-pending-retry-triggers`: owning start, finish including early refusal/idempotence, tidy apply/end retry saved obligations; read-only dry-run/inspector status/non-owner do not mutate or retry, and ordinary owner status adds no new pending retry (existing auto-finish is separately journaled); current generation/explicit intent remains bound.
- `tidy-pending-cache-fairness`: unchanged fingerprint cannot suppress due retry, held/failed rows remain; ten-second admission/budget deferred items stay named/queued with age intact; slow oldest item does not starve others or count fake attempts.
- `tidy-pending-visibility`: start/status/cleanup show every pending target with logical size/partial/unknown/age/count/reason and command; 1 GiB/7-day warnings fire including cached/unknown data; fleet/JSON remain stable and notification consumption never hides rows.
- `tidy-pending-escalation`: three eligible retries or seven days causes final proof classification; published/no-live/exact-identity duplicates are removed safely, private/unknown/KEEP/live cases remain with one stable notice/exact safe command, no force escalation or age-only lock/lease stealing.
- `tidy-pending-partial-long-path`: contained >260-character data, held file/permission failures and quarantine restart preserve exact error/pending and only confirmed byte counts; later safe retry removes it, permanent OS refusal produces visible needs-person rather than a false success.
- `tidy-pending-generation-notices`: later lease or recreated branch/path cannot be touched by old pending item; notice IDs persist across restart/receipt interruption, same identity doesn't spam new notices, changed generation gets separate authority/notice and old receipt resolves without data loss.
- `tidy-pending-workflow-keeps`: fake leased/dirty/unverified/safe-return-unavailable/provider timeout/closed branch private tip and mode fallback refusals all enroll; later valid dependency/proof allows safe reclaim, unknown schemas/capabilities never invoke raw fallback.
- `tidy-pending-threshold-policy`: home retry/age/size settings validate and preserve unrelated registry fields; policy-retained coordinator/evidence/warm-reserve remains visible with defined human handoff, never auto-deleted from alert thresholds.

Done requires all these gaps plus the mapped current-return regressions, targeted only after implementation approval. Tests assert actual durable records/triggered retries and absence of destructive calls, not merely console strings. No production cleanup or full local suite is part of this plan task.
