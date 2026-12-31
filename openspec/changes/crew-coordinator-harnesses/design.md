## Context

A managed coordinator start runs a fixed interactive command in the coordinator folder, in the person's Herdr shell, with no prompt and no permission flags. The coordinator then runs `crew start`, which needs that terminal's `HC_TERMINAL_ID` and `CREW_HOME`.

Checked from local help and listings, with no model call and no live session: Codex CLI 0.167.0, OpenCode 2.1.4, GitHub Copilot CLI 1.0.107.

## Per CLI

The flags, list commands, providers, effort ranges and login evidence per CLI are in `docs/models-contract.md`, "Coordinator-only CLIs".

- **Shared background servers.** Codex and OpenCode normally run commands from a shared background process, which would not carry this terminal's variables, so `crew start` could fail or claim another terminal. `--no-daemon` and `--standalone` are required.
- **OpenCode limits.** Its full interface has no model option, so Crew uses `opencode mini`, which has no effort option.
- **Permissions.** Crew adds no approval, sandbox or trust flags.

## Decisions

- **Separate harness lists.** `AGENTS` stays the worker list; `crew spawn --agent codex` is still refused.
- **Additive catalog.** `coordinatorHarnesses` and `coordinatorModels` carry the new rows. Today's Herdr treats every `models` row as a worker choice, so adding them there would break its worker lists.
- **No curated set.** As directed at approval, every model the CLI reports is offered, with any login it holds, including an API key. A choice is excluded only when the CLI is missing, signed out, does not list it or cannot take the effort.
- **Saved backups stay editable.** Preview and apply judge the preferred choice and newly added backups. A backup that stopped working is skipped by plan, not an edit blocker.
- **Identity.** Model IDs are each provider's own. Claude through Copilot (`claude-opus-5.5`) is a different choice from Claude Code's `claude-opus-5-5`.
- Claude, A1 and Pi keep their curated coordinator set and behaviour.

## Risks

- Support rests on each CLI's help and listings. Tests use fake executables; the first real start of each CLI is unproven until a person runs it.
- An older Crew refuses the whole dispatch policy once a new harness is saved in it.
- Until Herdr is updated, it rejects a plan naming a new harness.
