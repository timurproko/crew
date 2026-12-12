# Tasks

Implementation prerequisite: PR 40 must be merged and this draft plan approved. PR 39 spooling is already on main. C does not depend on B/PR 41; preserve B's unknown optional fields if it lands first.

## 1. Context-limited workers transfer safely to fresh sessions

- [ ] 1.1 Add owner-set context-limit configuration with default 100 and strict finite-positive validation plus harness-aware current status-line parsing; context-renewal tests cover boundary equality, legacy defaults, unsupported/stale evidence, quota percentages and quoted prose.
- [ ] 1.2 Implement generation/lifecycle-safe same-copy takeover with pre/post-stop Git checks and clean/committed or proven-idle dirty eligibility; context-takeover-race tests cover unpublished commits, dirty busy deferral, idle dirty continuity, new writes during stop, operations/locks and unknown/unconfirmed Core evidence without concurrent writers.
- [ ] 1.3 Generate durable takeover briefs with original task/report/PR/review/Git/dirty state and preserve task identity, placement, terminal history, fixed review head and optional fix obligations; fake-agent tests prove long Unicode/quoted prompts use PR 39 transport without a local Claude installation.
- [ ] 1.4 Permit same-profile singleton context renewal without consuming quota fallback, and bound immediate repeated overflow; focused tests prove saved coordinator policy retention, no fabricated quota failure and needs-a-person rather than renewal churn.
- [ ] 1.5 Add one-line wait/status events and additive full JSON while preserving read-only inspection, --all and fleet v1; update README/docs/help/generated coordinator rules, and pass focused authority/template tests plus A's automatic-ship-finish and wait-deferred-review-cleanup gaps. Commit this outcome separately.

## 2. Provider refusals hand over to an allowed different provider

- [ ] 2.1 Classify explicit current stopped policy/content diagnostics before transient retries, with immediate handover preferred and no more than one continuation; provider-refusal tests cover the reported Codex error, one prior nudge, genuine permission/questions, old transcript text and unchanged ordinary network/quota recovery.
- [ ] 2.2 Add normalized policyProvider identity and task/project refusal-provider-order preferences with admission freezing and metadata-preserving registry edits; refusal-provider-order tests cover precedence/default/validation, all profile containers, same-provider models/accounts/harnesses, contradictory/ambiguous gateways and no saved-policy widening.
- [ ] 2.3 Reuse safe takeover and unchanged task/refusal context for independent provider evaluation, persisting attempted families per obligation; tests cover missing/exhausted alternatives, repeat waits, profile/session changes, exact reviewer-head continuity, dirty-copy safety and no policy/permission changes or round resets.
- [ ] 2.4 Document refusal versus network recovery and provider priority semantics in README/docs/help/generated rules; focused tests cover non-owner/no-fallback guards, one-line events, preserved B metadata, existing-home refresh and A's wait/relaunch/cleanup regressions. Commit this outcome separately; Windows/Linux CI must pass the full suite.
