## ADDED Requirements

### Requirement: Model policy has a private versioned local contract

Crew SHALL advertise contract v1 without opening a home and expose a bounded JSON policy view and typed preview, apply and restore for an explicit existing absolute home. Mutations SHALL reuse policy validation, the expected byte revision, writer lock and private backup and restore. Account selectors SHALL be opaque and local; login display text SHALL be confined to account-display fields.

#### Scenario: Settings edits a legacy list

- **WHEN** a local client previews and applies typed edits with the current revision
- **THEN** the same validation governs both operations, and applying changes only the requested policy and necessary version metadata while preserving unrelated settings

#### Scenario: An identifier looks like a saved login

- **WHEN** a custom model ID contains a known login, even without a separator, or an exact curated public pair coincidentally matches a selector
- **THEN** Crew masks and refuses the custom identifier but preserves the public pair

#### Scenario: Revision changes after preview

- **WHEN** another writer changes the policy before apply or restore
- **THEN** Crew refuses with a stable stale-revision code without replacing the file or printing private contents

#### Scenario: A client restores a private backup

- **WHEN** restore supplies a verified home-local backup and the current expected revision
- **THEN** Crew restores the original bytes and protects the displaced bytes through the same transaction

### Requirement: Model catalog is passive and retains saved choices

Crew SHALL list bounded, sourced and dated harness, provider, model and login observations. Passive catalog reads SHALL NOT renew credentials or call paid models. Refresh SHALL be explicit and bounded, and unavailable evidence SHALL stay unknown without erasing saved choices or implying entitlement.

#### Scenario: Catalog refresh fails or loses a model

- **WHEN** discovery is unavailable or a saved model is no longer returned
- **THEN** the saved choice remains visible with distinct provenance and availability evidence or explicit unknown

### Requirement: Coordinator inspection distinguishes live evidence from next-start choices

Crew SHALL report only verified current owner identity and launch facts as known. Next-start planning SHALL explain skipped choices without contacting a paid model or renewing credentials. Managed plan and launch SHALL use the saved choices, not the current coordinator's account or session evidence.

#### Scenario: Core evidence is stale or conflicting

- **WHEN** an inspector cannot prove the identity, model or effort of the running coordinator
- **THEN** the unproven fields are unknown and saved preferences are shown separately

#### Scenario: A preferred choice cannot start

- **WHEN** a saved row is ineligible, including a legacy Claude account Auto row or a known exhausted choice
- **THEN** the plan shows why, selects the first eligible approved backup in order if one exists, and does not infer a login; unknown quota alone is not a blocker

### Requirement: Interactive coordinator launch is explicit and guarded

Crew SHALL require explicit new or exact resume intent, recheck owner and expected policy revision at launch admission, and use fixed interactive harness arguments for managed choices. Unconfigured homes SHALL retain their legacy route. Crew SHALL NOT automatically restart, switch, resume or change an existing coordinator or its workers.

#### Scenario: The home is already owned or the revision is stale

- **WHEN** another live coordinator owns the home, ownership cannot be resolved safely, or the policy revision or exact planned choice no longer matches
- **THEN** the managed launcher starts nothing, not even a backup

#### Scenario: An exact session cannot be proven resumable

- **WHEN** the requested session cannot be bound to the same compatible harness, login and local session store
- **THEN** Crew refuses without trying the latest session, another account or a new conversation

## MODIFIED Requirements

### Requirement: Coordinator launch policy is separate and passive

Crew SHALL store and resolve optional home-wide `coordinatorLaunch` settings independently of worker dispatch. Unset settings SHALL preserve today's launcher. A configured policy SHALL resolve a preferred choice or the approved list order, plus optional effort. A managed Claude launch SHALL require an exact saved account. Resolution SHALL NOT start, switch, resume, authenticate or probe a coordinator session.

#### Scenario: Preferred choice and ordered backups

- **WHEN** the person pins a coordinator choice and supplies an approved order
- **THEN** the preferred choice comes first and remaining choices stay in order after deduplication; Auto effort yields no override

#### Scenario: Claude login Auto

- **WHEN** the preferred Claude model uses account Auto and backups are configured
- **THEN** Crew shows the saved Auto row as skipped with `Pick a Claude account for the coordinator` and considers the approved backups in order without recombining their accounts and models

#### Scenario: Claude login Auto without backups

- **WHEN** the preferred Claude model uses account Auto and no backups are configured
- **THEN** Crew shows the saved row, asks for an exact Claude account and does not launch

#### Scenario: Legacy home is converted

- **WHEN** a legacy dispatch file is converted
- **THEN** Crew does not create launch preferences or backups from worker profiles, saved logins or environment hints
