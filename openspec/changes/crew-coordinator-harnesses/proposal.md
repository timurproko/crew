## Why

Crew starts a managed coordinator only through Claude Code, A1 and Pi. A person who has Codex CLI, OpenCode or GitHub Copilot CLI cannot run the same model through that provider, and Herdr's Profile field cannot get a truthful answer for those CLIs.

## What Changes

- Accept `codex`, `opencode` and `copilot` as coordinator harnesses in `coordinatorLaunch`. Workers stay on `a1`, `pi` and `claude`.
- List their models and support verdicts in new catalog fields, leaving the existing `harnesses` and `models` fields unchanged.
- Judge each (model, harness, effort, login) in preview, plan and launch, and start a supported choice with fixed interactive arguments.
- Keep existing Claude, A1 and Pi behaviour unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `worker-dispatch`: coordinator launch covers three more CLIs with their own support and login rules.

## Impact

`models-contract.mjs`, coordinator parts of `crew.mjs`, `crew.test.mjs`, `docs/models-contract.md`, `docs/model-policy.md`, `README.md`. Herdr needs its own change to read the new fields.
