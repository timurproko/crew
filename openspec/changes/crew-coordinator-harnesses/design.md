## Context

A managed coordinator start runs a fixed interactive command in the coordinator folder, in the person's Herdr shell, with no prompt and no permission flags. The coordinator then runs `crew start`, which needs that terminal's `HC_TERMINAL_ID` and `CREW_HOME`.

Checked from local help and listings, with no model call and no live session: Codex CLI 0.167.0, OpenCode 2.1.4, GitHub Copilot CLI 1.0.107.

## Per CLI

| | Codex CLI | GitHub Copilot CLI | OpenCode |
| --- | --- | --- | --- |
| Start | `codex --no-daemon -c model_provider="openai" -m ID` | `copilot --model ID` | `opencode mini --standalone --model PROVIDER/ID` |
| Effort | `-c model_reasoning_effort="E"`: low to max | `--reasoning-effort E`: minimal to max, `off` sent as `none` | `auto` only |
| Crew provider | `openai-codex` | `github-copilot` | `openai-codex` (its `openai`), `github-copilot` |
| Signed in | `codex login status` reports a ChatGPT login | `loggedInUsers` in `$COPILOT_HOME/config.json`, or a GitHub token variable | `opencode auth list --standalone` names the provider |
| Model list | `codex debug models` | model list in `copilot help config` | `opencode models --standalone` |

- **Shared background servers.** Codex and OpenCode normally run commands from a shared background process, which would not carry this terminal's variables, so `crew start` could fail or claim another terminal. `--no-daemon` and `--standalone` are required.
- **OpenCode limits.** Its full interface has no model option, so Crew uses `opencode mini`. No effort option was found there. Its `openai` login may be a subscription or an API key and Crew does not open credential storage to tell; the docs say so.
- **Permissions.** Crew adds no approval, sandbox or trust flags. Each CLI asks the person; Codex will ask before `crew` writes outside the coordinator folder.
- **Environment.** Drop `COPILOT_PROVIDER_*`, `COPILOT_MODEL` and `COPILOT_ALLOW_ALL` for Copilot, so a custom endpoint or blanket approval cannot replace the approved choice.

## Decisions

- **Separate harness lists.** `AGENTS` stays the worker list. A coordinator list adds the three names, so `crew spawn --agent codex` is still refused.
- **Additive catalog.** `coordinatorHarnesses` and `coordinatorModels` carry the new rows in the existing shapes, and `coordinator --capabilities` names them. Today's Herdr treats every `models` row as a worker choice, so adding the rows there would break its worker lists.
- **Curated support.** `supported` is only a curated (harness, provider, model) set whose CLI is installed and signed in. Codex: the four `openai-codex` models A1 and Pi have. Copilot: `gpt-6.1-sol`, `gpt-6.1-terra`, `claude-opus-5.5`, `claude-sonnet-5.5`, `claude-haiku-5.5`. OpenCode: the four `openai` models, plus `github-copilot/gpt-6.3-astra`. Others show `coordination-unverified`.
- **Apply answers.** Preview and apply refuse an unsupported choice on a new harness with `unsupported-coordinator` and the reason. Claude, A1 and Pi edits are accepted as before.
- **Identity.** Model IDs are each provider's own. Claude through Copilot (`github-copilot`, `claude-opus-5.5`) is a different choice from Claude Code's `claude-opus-5-5`; Crew does not alias them.

## Risks

- Support rests on CLI help and listings. Tests use fake executables; the first real start of each CLI is unproven until a person runs it.
- An older Crew refuses the whole dispatch policy, worker lists included, once a new harness is saved in it. Clear the coordinator choice before rolling back.
- Until Herdr is updated, it rejects a plan naming a new harness.
