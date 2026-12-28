# Design

## Context

`crew.mjs` reads `config/crew-dispatch.json` in `dispatchConfig`, selects scoped lists and expands saved accounts in `workChain`, and checks installation and quota after selection. The legacy global reader accepts more shapes than the coordinator section reader. New tasks already record `dispatch.sharedQuota`, but `replaceWorker` reopens the config and uses the current global value. The generated coordinator instruction template lives in `crew.mjs`; the repository's managed `AGENTS.md` is not that template.

## Goals / Non-Goals

- Keep one source for every existing worker list, preserve all convertible legacy choices, and isolate migration from normal reads.
- Expose reusable validation, byte-revision transactions and launch resolution for step 2. No desktop JSON contract, catalog, coordinator launch or changes to running coordinators in this step.

## Decisions

### Keep legacy keys as the storage for Normal and Creative work

In the existing file, `policyVersion: 1` marks the new shape. An absent marker selects the legacy reader; unknown versions refuse. Keep `default`, `roles`, `projects`, `rules`, `shared_quota` and `coordinators` as the authoritative legacy fields. Normal is the resolution of `default` and its overrides. Creative work aliases `rules[0]`, including its full editable `when`, without copying the list or assuming every home has that rule. A conversion writes `levels: {"hard":{},"simple":{},"on-demand":{}}` at the root; omitted level nodes elsewhere have the same empty meaning. A level node can hold `default`, `roles` and `projects`, with the existing project-list/role forms. Each coordinator section may have its own `levels`, never inheriting a global level.

Versioned worker lists can retain their legacy shapes or use `{ "profiles": [...], "effort": "auto" }` with optional list effort; no legacy list is rewritten into that shape. A missing row effort or versioned `auto` in that wrapper inherits the list effort, then the harness default. An explicit row effort wins. Preserve existing legacy profile interpretation, including aliases, shorthand and legacy optional values. Reuse the same normalized resolution for legacy and v1; metadata not understood by the resolver remains in the raw document. A malformed known field, ambiguous shape or misplaced reserved key cannot be treated as metadata. Conversion and direct v1 reads reject it at its field path, while unrelated metadata is preserved without scanning inside arbitrary metadata objects. Ordinary legacy reads retain their existing behavior.

### Make base choices explicit

`crew spawn sample --project demo --level hard "Inspect the change."` and `crew agents --project demo --level creative` choose an explicit base; `--level normal|creative|hard|simple`, `--rule N` and `--pick N` are mutually exclusive. `crew spawn sample --project demo --pick 2 "Try this variant."` or `crew agents --project demo --pick 2` selects the second configured On demand row, before quota ordering or account expansion. No other row is a backup for a pick. Positive one-based indices are required for new picks; existing rule numbering and parsing remain unchanged.

Choose the verified owner section or global first. Resolve the requested level's applicable nonempty list in project-role, project, role, default order. No applicable Hard or Simple list means scoped Normal, not a global lookup; eligibility failure after choosing a nonempty list never triggers that fallback. Apply existing flags, account expansion, deduplication and quota ordering after base selection. An explicit level or pick checks eligibility even for a single candidate; legacy launches without those selectors keep the singleton shortcut. A global accountless On demand row can expand within that row under the existing semantics; a coordinator-scoped row is literal. Preserve legacy listing sources and diagnostics on legacy flags. Thread new selection flags through existing explicit selector paths consistently, including explicit reselection; automatic review/fix and recovery must never select On demand by inference.

Use the saved effective quota measurement preference for all saved chains, including global, without re-reading dispatch if the snapshot is complete. For historical records without a snapshot keep the saved chain and the existing per-command fallback for measurement. Only explicit reselection or an old task without a saved chain can build a chain from the live policy. Do not write to task records merely to convert the config.

### Keep coordinator launch settings separate

`coordinatorLaunch` exists only at the root. When absent, return a legacy/default resolution rather than importing a worker profile. When configured, its shape is `{ "preferred": "auto" | choice, "effort": "auto" | effort, "backups": [choice, ...] }` (omitted effort means Auto; omitted backups means empty). A choice is `{ "harness": "a1" | "pi" | "claude", "model": "id", "provider": "provider-id", "accountRef": "reference" }`. For A1/Pi, `provider` is required and `accountRef` is forbidden; for Claude, `provider` is implicit and `accountRef` is a private exact saved-login reference, or `auto` for the preferred choice only. A backup is always an exact approval, never expanded. Reject invalid combinations and empty Auto policies. Step 2 owns actual entitlement, support/availability checks and private-reference mapping at the client boundary.

A pin precedes backups; model Auto follows the explicitly approved order. Claude account Auto for a pinned model uses the verified current login, or one unpinned launch when unknown, regardless of which backups were approved. Append those exact choices in their approved order; never use a backup login with the preferred model. An order containing only a non-Claude backup is valid. An explicit pin/order is authoritative. Deduplicate by harness/provider/model/account, omit Auto effort, and do not synthesize launch preferences or backups during migration. The resolver is passive and takes already-resolved owner identity when available; it does not read credentials or launch/ping an agent. The existing launcher remains untouched.

### Make migration opt-in and reversible

Provide a human CLI, separate from the step 2 JSON interface: `crew config dispatch-migration preview`, `crew config dispatch-migration apply --expect REVISION`, and `crew config dispatch-migration restore BACKUP_ID --expect REVISION`. Preview is a read of the selected existing home. Apply/restore require the normal owner authority for config mutations in this CLI; the reusable transaction is separate from admission/terminal state and step 2 can attach its own explicitly validated local authority. An absent legacy file remains absent; there is nothing to convert. The preview prints a revision and eligibility, not config or account contents.

Use a byte-derived revision and a per-home dispatch writer lock. Under the lock, re-read exact bytes, check the expected revision and current path identity, validate all scopes and the intended result, and refuse duplicate JSON keys, collisions, unsupported versions or invalid known fields. Make the conversion additive without reserializing legacy values (including unknown metadata or number lexemes). Privately save and verify the original bytes with a generated backup ID and appropriate permissions for Windows and POSIX. Stage a private sibling file, flush and atomically replace without deleting the destination first; use bounded sharing-error retries. Read back the published bytes and revalidate. Restore is a separate guarded transaction with an ID restricted to that home's verified backups and a new backup of the displaced file. If post-replace verification fails, roll back only while the operation's own write can still be attributed safely; otherwise preserve the backup and report recovery, not success. Do not print account identifiers, config bodies, or backup contents.

## Risks / Trade-offs

- Stricter migration validation could reject a permissively read legacy file. Leave that file untouched and runnable as legacy; provide a diagnostic pointing to the ambiguous/invalid field. An ordinary valid conversion cannot change selection.
- External editors do not honor the lock. Recheck immediately before replacement and verify afterward; document that no lock guarantees an atomic compare-and-swap against a non-cooperating editor racing the final rename. Never roll back over a detected newer edit.
- A valid provider/model reference is not proof of coordinator capability or access. No live model checks or login calls are added here.

## Migration Plan

Land read support before any explicit conversion. Exercise preview, apply and restore only on temporary homes with invented data; compare legacy and converted results against the same fake account/quota evidence. Defer user adoption and the Herdr writer/launcher to their own steps. If necessary, restore the original backed-up bytes before using an older Crew; older versions do not honor the new levels or launch policy.
