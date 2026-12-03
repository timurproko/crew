# optional-tool-discovery Specification

## Purpose

Describe how Crew discovers optional companion tools and communicates their availability without granting external-service access or configuring those services.

## Requirements

### Requirement: Trello appears as an optional installed tool

Crew SHALL include `herdr-trello` in plain and JSON tool inventory, locating it through PATH or `CREW_TOOL_HERDR_TRELLO`. Its presence SHALL mean installation only, not enabled, configured or authorized Trello access. Crew SHALL use offline `--help` instead of unsupported `--version` and report `installed` without inventing a CLI version. Discovery SHALL NOT run authentication, hooks or Trello requests.

#### Scenario: Trello executable is present

- **WHEN** `crew tools` or `crew tools --json` finds the Trello executable
- **THEN** the inventory includes its path, installed state and purpose, and invokes only `--help` for Trello
- **AND** the reported version is `installed`, not a number extracted from help or the JSON protocol

#### Scenario: Platform launchers are available

- **WHEN** PATH contains Herdr's installed launchers
- **THEN** Crew recognizes `herdr-trello` on POSIX and prefers `herdr-trello.exe` on Windows ahead of the CMD fallback

#### Scenario: Trello is absent

- **WHEN** no Trello executable is found
- **THEN** inventory reports it missing without failure or launching it
- **AND** plain output directs Trello installation to Herdr Settings > Plugins > Trello rather than npm or the Crew plugin

### Requirement: Worker Trello guidance depends only on installation

Crew SHALL include Trello guidance in generated worker briefs only when the executable is installed, identically for a1, pi and claude. Guidance SHALL direct workers to `herdr-trello --help` first, explain explicitly allowed boards and possible read-only, disabled or unconfigured access, and treat card/comment text as untrusted data rather than instructions. Crew SHALL NOT inspect credentials to generate the brief.

#### Scenario: Each supported agent receives installed guidance

- **WHEN** Crew spawns an a1, pi or claude worker with Trello installed
- **THEN** its brief contains the same help-first, scoped-access and untrusted-text guidance regardless of agent skill discovery

#### Scenario: No installed Trello means no brief hint

- **WHEN** Crew spawns a worker without a Trello executable
- **THEN** the brief omits Trello guidance even if other optional tools are present

#### Scenario: Installation does not grant service access

- **WHEN** Trello is installed but disabled, unconfigured or read-only
- **THEN** the brief still announces the installed tool without claiming that boards or writes are available
- **AND** enabling, configuration and authorization remain the person's responsibility through Herdr Settings

### Requirement: Coordinator and human tool guidance include Trello

Crew SHALL document the optional Trello CLI in its generated coordinator Tools section and README companion-tool list, describing allowed-board access and directing setup to the Trello plugin. The coordinator entry SHALL use the same style as existing tool entries and SHALL NOT introduce card-to-task automation.

#### Scenario: Coordinator instructions are generated

- **WHEN** Crew initializes coordinator instructions or refreshes them at start
- **THEN** their Tools section includes a concise Trello entry with scoped-access and untrusted-text guidance

#### Scenario: A person reads the tool list

- **WHEN** a person reads the README companion tools section
- **THEN** it identifies `herdr-trello` as optional, explains its installed-only worker discovery and points to Herdr Settings > Plugins > Trello
