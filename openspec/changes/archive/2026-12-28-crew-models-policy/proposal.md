# Proposal

## Why

Crew needs a versioned settings model before Herdr can safely edit worker selection and next-start coordinator choices. Adopting it must not change existing dispatch results, overwrite hand edits, or add coordinator backups the person did not approve.

## What Changes

- Add worker levels and explicit On demand picks to `crew spawn` and `crew agents`, keeping Normal and Creative work backed by the existing default and first numbered rule.
- Store and resolve a separate home-wide `coordinatorLaunch` policy without starting, switching or resuming a coordinator.
- Add explicit revision-checked migration and restore, and keep saved worker candidates and quota-measurement preferences independent of later settings edits.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `worker-dispatch`: Versioned model policy, scoped worker levels, reversible conversion, saved quota policy and passive coordinator launch choice resolution.

## Impact

Crew's dispatch loading, selection, saved worker recovery, CLI help and generated coordinator instructions. No Herdr changes, desktop JSON protocol, model catalog, coordinator launch commands or live-session changes in this PR.
