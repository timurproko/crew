# Crew tidy implementation tasks

Reduced scope; see [tidy-plan.md](tidy-plan.md). One task group per PR outcome, in order.

## 1. Records-only task folders
- [x] Replace the brief's task-folder output exception with the records-only rule and `.artifacts/` scratch.
- [x] Add the same rule to the coordinator rules; gap `tidy-brief-records`.

## 2. Size guard in status
- [x] Bounded task-folder measurement; JSON `taskFolder`; plain warning at 256 MiB; gap `tidy-status-size`.

## 3. `crew tidy` prunes closed task folders
- [x] Classification, dry run, owner-only apply under the task lock, per-task summary, coordinator listing;
      gap `tidy-task-folder-prune`.

## 4. Delivery delegation and session end
- [ ] Relay `delivery cleanup [--apply]` per delivery project, skipping apply while copies are held; tidy at
      `crew end`, one-line hint at `crew start`; gap `tidy-delivery-cleanup`.

## 5. Unblock returns and spawns
- [ ] Remove an empty pre-boot `index.lock` at return; gap `tidy-stale-index-lock`.
- [ ] Ignore task-less folders in worker-space occupancy with a warning; gap `tidy-non-task-folder`.
- [ ] README commands and layout.
