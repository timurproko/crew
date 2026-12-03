# Proposal

## Why

Crew does not announce Herdr's installed Trello CLI, so workers may miss an available tool depending on their agent's skill discovery. A shared optional-tool entry will expose it consistently without coupling Crew to Trello credentials or provider requests.

## What Changes

- Add optional `herdr-trello` inventory and installed-only worker guidance for a1, pi and claude through the existing shared tool table.
- Probe Trello with offline `--help`, not unsupported `--version`, and display `installed` without inventing a version.
- Direct missing-tool setup to Herdr Settings > Plugins > Trello, never an npm install.
- Describe allowed-board scope, possibly disabled/unconfigured or read-only access, and untrusted card/comment text in worker guidance.
- Add one Trello line to the generated coordinator Tools section and update the README companion-tool list.
- Extend nearby inventory/brief tests with focused fake-tool coverage; no real Trello calls.

## Capabilities

### New Capabilities

- `optional-tool-discovery`: Safe discovery of the optional Trello CLI in tool inventory and agent-independent guidance.

### Modified Capabilities

None. Existing lifecycle, dispatch and tool-maintenance requirements remain unchanged.

## Impact

- Implementation targets: `crew.mjs`, `crew.test.mjs` and `README.md`.
- No new dependencies, npm package, authentication flow, hooks, provider calls, or changes to herdr-app.
- No card-to-task automation or new authorization authority; discovery does not mean Trello is enabled or configured.
