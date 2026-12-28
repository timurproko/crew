# Tasks

## 1. Versioned worker policy and level selection

- [ ] 1.1 Normalize legacy and v1 worker policies without rewriting legacy files; cover scope resolution, list effort and legacy shorthand in targeted cases.
- [ ] 1.2 Wire levels and explicit picks into worker selection; cover empty-level Normal fallback, exhausted nonempty lists, Creative rule numbering, On demand isolation, invalid selectors, and explicit profile flags with fake accounts/quota. Add concise help, README and generated coordinator-template examples.
- [ ] 1.3 Freeze the effective quota preference for global and scoped saved chains; exercise handover, unflagged relaunch, context renewal and explicit reselection against edited, unreadable and unchanged config in isolated fixtures, including older task records.

## 2. Passive next-start coordinator choice

- [ ] 2.1 Store and validate home-wide preferred model/account, effort and exact ordered backups; document the format with invented choices. Cover unset policy, invalid/newer input, isolation from worker scopes, current listed Claude login, Auto, duplicate handling, and refusal to invent backups with pure resolver cases.

## 3. Revision-checked conversion and restore

- [ ] 3.1 Implement human preview/apply/restore and reusable migration transactions. Cover stale edits, held locks, duplicate keys and reserved collisions, invalid unselected scopes, private original bytes, write/readback failure, guarded rollback, and restoration in temporary homes. Document command examples and the local editor race limit.
- [ ] 3.2 Compare legacy and explicitly converted files in table tests, including no/default/numbered rule, each role, project and coordinator scope, floor/unknown/unusable quota, account expansion, deduplication, explicit flags and no-fallback. Assert no write on reads, independent identical saved chains, and no migrated coordinator launch backups.
