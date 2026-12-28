# Worker dispatch delta

## ADDED Requirements

### Requirement: Worker levels preserve existing selection semantics

Crew spawn and agents SHALL accept Normal, Creative work, Hard and Simple as explicit levels. Normal SHALL retain existing dispatch precedence and Creative work SHALL refer to the first numbered rule of the selected coordinator policy. Hard and Simple SHALL use scoped Normal when no applicable list is configured. Named levels SHALL NOT renumber rules or infer a choice from task prose.

#### Scenario: An existing policy is converted

- **WHEN** the same dispatch is used before and after explicit conversion, with the same role, project, owner identity, overrides and quota evidence
- **THEN** existing flags and unflagged selection produce the same sources, candidates, account expansion, quota ordering and first choice

#### Scenario: No Hard or Simple list applies

- **WHEN** a caller names Hard or Simple and the selected policy provides no applicable nonempty list for it
- **THEN** Crew uses the same Normal chain that would have been chosen without a level

#### Scenario: Creative work is requested

- **WHEN** a caller requests Creative work
- **THEN** Crew uses the same list as rule 1 in the selected policy, including refusal if that rule does not exist

#### Scenario: Configured level is exhausted

- **WHEN** a nonempty selected level has no usable candidate
- **THEN** Crew refuses rather than substituting Normal or borrowing from another coordinator policy

#### Scenario: An explicit selector resolves to one candidate

- **WHEN** a launch with `--level` or `--pick` resolves to one candidate
- **THEN** Crew checks it and refuses known unavailability before admission; legacy launches without either flag retain their singleton shortcut

### Requirement: On demand requires an explicit pick

Crew SHALL use an On demand worker row only when a caller picks it by its one-based position in the applicable On demand list. A pick SHALL NOT include other On demand rows or a Normal fallback. Worker base selectors SHALL be mutually exclusive.

#### Scenario: A caller picks a row

- **WHEN** a caller names an existing On demand row with `--pick`
- **THEN** only that configured row is used as the base, with existing explicit profile override and account semantics

#### Scenario: No pick or an invalid pick is supplied

- **WHEN** no row is picked, the index is missing or out of range, or multiple base selectors are supplied
- **THEN** Crew never draws from On demand implicitly and refuses invalid or conflicting inputs before admission

### Requirement: Saved worker quota measurement stays frozen

Crew SHALL save the effective shared-quota preference for each new worker chain, including global chains. Recovery SHALL use the saved preference without consulting current dispatch when the saved chain and preference exist. Explicit reselection SHALL rebuild both from current configuration.

#### Scenario: Global dispatch is edited during a task

- **WHEN** a task has a saved global chain and quota preference and the dispatch file changes or becomes unreadable
- **THEN** saved-chain handover, unflagged relaunch and context renewal still use the recorded chain or profile and measurement preference

#### Scenario: A historical task lacks a quota snapshot

- **WHEN** a legacy record has saved candidates but lacks the measurement preference
- **THEN** recovery retains those candidates and uses the existing command-specific quota default for that record, rather than fabricating a historical choice

### Requirement: Coordinator launch policy is separate and passive

Crew SHALL store and resolve optional home-wide `coordinatorLaunch` settings independently of worker dispatch. Unset settings SHALL preserve today's launcher. A configured policy SHALL resolve preferred choice or Auto, optional effort, and only explicitly approved backups. Resolution SHALL NOT start, switch, resume, authenticate or probe a coordinator session.

#### Scenario: Preferred choice and ordered backups

- **WHEN** the person pins a coordinator choice and supplies an approved order
- **THEN** the preferred choice comes first and remaining choices stay in order after deduplication; Auto effort yields no override

#### Scenario: Claude login Auto

- **WHEN** the preferred Claude model uses account Auto and backups are configured
- **THEN** Crew uses the verified current login, or one unpinned preferred choice when unknown, followed by the exact approved backup tuples in order without recombining their logins and models

#### Scenario: Claude login Auto without backups

- **WHEN** the preferred Claude model uses account Auto and no backups are configured
- **THEN** it resolves only to the current verified login or, when unknown, an unpinned launch, without error or expansion to other saved accounts

#### Scenario: Legacy home is converted

- **WHEN** a legacy dispatch file is converted
- **THEN** Crew does not create launch preferences or backups from worker profiles, saved logins or environment hints

### Requirement: Versioned model policy conversion is explicit and reversible

Crew SHALL read legacy dispatch without writing it. Apply and restore SHALL use a home-local lock and expected source revision, validate before publication, retain a private byte-exact backup, atomically replace the file and verify the result. Unrecognized versions, ambiguous input and stale revisions SHALL refuse without overwriting current bytes.

#### Scenario: A valid legacy file is converted

- **WHEN** explicit Apply names the current revision of a convertible file
- **THEN** version 1 retains the original policy and unknown metadata, starts Hard, Simple and On demand empty, and preserves the byte-exact source for restore

#### Scenario: Another writer or an ambiguous file is found

- **WHEN** the file changed after preview or contains unsupported versions, duplicate keys, conflicting reserved fields or invalid known fields in any scope
- **THEN** the mutation refuses with a clear location or revision reason without exposing account configuration contents

#### Scenario: A reserved key is misplaced

- **WHEN** conversion or a direct v1 read finds a reserved setting outside its defined scope
- **THEN** Crew refuses with the field path and does not drop unrelated metadata; ordinary unversioned reads keep their legacy behavior

#### Scenario: Restore is requested or verification fails

- **WHEN** the person restores a verified backup, or verification fails after replacement
- **THEN** the previous bytes can be reinstated by guarded atomic replacement without overwriting a newer edit, and uncertain state leaves recoverable private backup bytes
