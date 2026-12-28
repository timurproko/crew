## ADDED Requirements

### Requirement: Model policy has a private versioned local contract

Crew SHALL advertise contract v1 without opening a home and expose a bounded JSON policy view and typed preview, apply and restore for an explicit existing absolute home. Mutations SHALL reuse policy validation, the expected byte revision, writer lock and private backup and restore. Account selectors SHALL be opaque and local; login display text SHALL be confined to account-display fields.

#### Scenario: Settings edits a legacy list

- **WHEN** a local client previews and applies typed edits with the current revision
- **THEN** the same validation governs both operations, and applying changes only the requested policy and necessary version metadata while preserving unrelated settings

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

Crew SHALL report only verified current owner identity and launch facts as known. Next-start planning SHALL explain skipped choices without contacting a paid model or renewing credentials. The current verified Claude login SHALL take precedence for Claude account Auto, without introducing any account or provider outside the approved choices.

#### Scenario: Core evidence is stale or conflicting

- **WHEN** an inspector cannot prove the identity, model or effort of the running coordinator
- **THEN** the unproven fields are unknown and saved preferences are shown separately

#### Scenario: A preferred choice cannot start

- **WHEN** a candidate has a proven blocker or Claude account Auto cannot establish the current login
- **THEN** the plan explains that skip and considers only explicitly approved backups in order; unknown quota alone is not a blocker

### Requirement: Interactive coordinator launch is explicit and guarded

Crew SHALL require explicit new or exact resume intent, recheck owner and expected policy revision at launch admission, and use fixed interactive harness arguments for managed choices. Unconfigured homes SHALL retain their legacy route. Crew SHALL NOT automatically restart, switch, resume or change an existing coordinator or its workers.

#### Scenario: The home is already owned or the revision is stale

- **WHEN** another live coordinator owns the home, ownership cannot be resolved safely, or the expected revision no longer matches
- **THEN** the managed launcher refuses before starting a harness

#### Scenario: An exact session cannot be proven resumable

- **WHEN** the requested session cannot be bound to the same compatible harness, login and local session store
- **THEN** Crew refuses without trying the latest session, another account or a new conversation
