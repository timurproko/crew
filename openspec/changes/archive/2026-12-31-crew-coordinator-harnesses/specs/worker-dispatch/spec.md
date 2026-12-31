## ADDED Requirements

### Requirement: Coordinator harnesses extend beyond worker agents

Crew SHALL accept Codex CLI, OpenCode and GitHub Copilot CLI as coordinator harnesses without offering them as worker agents. Their models and verdicts SHALL be listed in catalog fields separate from the worker-usable ones.

#### Scenario: A client reads the catalog

- **WHEN** a client reads the catalog with the three CLIs installed
- **THEN** they appear in the coordinator fields and the existing harness and model fields are unchanged

#### Scenario: A worker names a coordinator-only CLI

- **WHEN** a worker list or spawn names one of these CLIs
- **THEN** Crew refuses it

### Requirement: New coordinator choices are judged before they are saved

For Codex CLI, OpenCode and Copilot CLI, Crew SHALL offer every model the CLI itself lists, and exclude a choice only when the CLI is missing or signed out, does not list the model or cannot take the effort. Preview and apply SHALL refuse a new such choice, and plan and launch SHALL skip it, with the reason.

#### Scenario: A profile cannot run the model

- **WHEN** a client applies a model and new harness pair that is not supported
- **THEN** nothing is saved and the refusal names the reason

#### Scenario: A saved login stops working

- **WHEN** plan finds the saved CLI signed out
- **THEN** that choice is skipped and only the saved backups are considered in order

#### Scenario: A CLI reports a model Crew has never seen

- **WHEN** a refreshed list includes it
- **THEN** it can be chosen and started on that CLI

### Requirement: New coordinator starts stay attached to the launch terminal

Crew SHALL start these CLIs interactively with the chosen provider and model, without a shared background server, and SHALL NOT add approval, sandbox or trust flags.

#### Scenario: A Codex or OpenCode coordinator starts

- **WHEN** a supported choice is launched
- **THEN** the CLI runs its commands from a private process that has this terminal's identity
