## REMOVED Requirements

### Requirement: Saved review starts swap advisory activity labels

Reason: crew no longer writes GitHub labels on pull requests, in any repository. Standing direction d:d-cz1ctr forbids review-label automation.

Migration: none. Review start still saves the reviewer and its fixed head; no GitHub label is read or written.

### Requirement: Saved review verdicts swap advisory result labels

Reason: the label half of this requirement is removed. Verdict recording is restated below as ADDED, without labels.

Migration: read the ADDED requirement "Saved review verdicts record the reviewed head".

### Requirement: Review label swaps remain advisory and definition preserving

Reason: crew writes no GitHub labels, so label swaps, definition handling and warnings no longer exist.

Migration: none.

### Requirement: Minimal review labels have explicit lifecycle limitations

Reason: crew writes no GitHub labels, so the Build, Review and Approved roles, their lifecycle and their limitations no longer exist.

Migration: none. Review state is still recorded on the task record as described in "Saved review verdicts record the reviewed head".

### Requirement: Review label names resolve by stable manifest key

Reason: crew no longer reads `labels/base.json`, and `CREW_REVIEW_LABELS_REPO` is no longer read.

Migration: none.

## ADDED Requirements

### Requirement: Saved review verdicts record the reviewed head

After saving an exact first-line verdict, crew SHALL record it on the reviewer and ship task with the reviewed head, the observed current head, staleness, and whether another review is needed. An APPROVE covering the current head SHALL be recorded as approved without waiting for CI. A missing or malformed verdict SHALL leave the recorded state unchanged. Crew SHALL NOT write GitHub labels for any of this.

#### Scenario: Reviewer approves

- **WHEN** a reviewer reports APPROVE covering the current head through crew done while CI is pending
- **THEN** completion is saved first and the verdict records the reviewed head as approved

#### Scenario: Reviewer requests changes

- **WHEN** a reviewer reports CHANGES NEEDED through crew done
- **THEN** completion is saved first and the earlier approved-head evidence is kept

#### Scenario: Report is malformed or missing

- **WHEN** a report lacks either exact first-line verdict or ordinary done validation refuses a missing report
- **THEN** no verdict is recorded and the ordinary command outcome is unchanged

#### Scenario: Bot-only head advancement is still approved

- **WHEN** an APPROVE is followed only by covered delivery commits
- **THEN** the recorded approval still covers the current head

### Requirement: Approvals survive later non-covered commits

Non-covered commits after an approval SHALL keep the prior APPROVE and mark it as needing another review, never as CHANGES NEEDED. An unverifiable head SHALL NOT become a CHANGES NEEDED verdict.

#### Scenario: Non-covered work needs delta review

- **WHEN** a relevant verdict or publication command observes non-covered commits after an approval
- **THEN** the recorded approval is kept, marked as needing another review, and no CHANGES NEEDED verdict is recorded

## MODIFIED Requirements

### Requirement: Terminal metadata is best effort

Crew SHALL bound terminal-metadata writes and never fail an otherwise successful command because labeling fails. Failures SHALL emit one single-line warning per affected hook on stderr, preserve saved task/report/verdict outcomes and leave JSON stdout valid. Metadata hooks SHALL NOT add GitHub requests, retries, background sweeps or mutations of unrelated terminals or labels.

#### Scenario: Terminal has ended or Core is unavailable

- **WHEN** a metadata hook cannot label its task's recorded terminal
- **THEN** the command continues with its normal exit result and saved facts, with one warning line and no retry

#### Scenario: GitHub advisory labels are disabled

- **WHEN** repository advisory-label writes are opted out or fail
- **THEN** local terminal metadata and persisted review context still update independently

#### Scenario: GitHub native approval is opted out

- **WHEN** repository native-approval writes are opted out with `DELIVERY_LABELS_ENABLED=false` or fail
- **THEN** local terminal metadata and persisted review context still update independently
