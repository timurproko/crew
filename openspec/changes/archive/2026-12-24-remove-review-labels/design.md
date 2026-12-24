# Design

## Context

Crew's review hook read `labels/base.json` from the shared workflows repository and wrote Build, Review and Approved labels on pull requests. Standing direction forbids review-label automation in every repository.

## Goals / Non-Goals

Remove every label read and write, and the configuration and saved state that existed only for them. Keep verdict recording, reviewed head, approval coverage, stale handling and the native APPROVE review unchanged. No workflow, label or repository setting changes; labels already on pull requests are left alone.

## Decisions

### Replace the hook, do not gate it

The hook is replaced by recorded review state rather than switched off by a flag, so no repository can turn labelling back on through `CREW_REVIEW_LABELS_REPO`. The `DELIVERY_LABELS_ENABLED=false` opt-out keeps skipping the native approval only.

### Drop label-only state

The saved label snapshot on reviewer tasks, the label warning and its deduplication marker are removed. Older saved records that still carry the snapshot are ignored, not migrated.

## Risks / Trade-offs

- Old task records with a label snapshot: the field is ignored, so no behavior depends on it.
- Pull requests keep labels written earlier; crew no longer touches them.

## Migration and verification

No migration. Label-only tests and the label fake are removed; verdict, approval, land and tell assertions stay. Windows and Linux CI run the complete suite.
