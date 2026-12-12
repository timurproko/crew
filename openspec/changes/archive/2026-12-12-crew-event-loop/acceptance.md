# Conditional implementation acceptance

Verdict: accepted only when an authorized human directly merges the containing exact pull-request head after required current-head validation, explicitly asks the active agent to execute that protected exact-head merge while it is currently eligible, or personally enables native auto-merge for the unchanged head and GitHub integrates it after validation succeeds.

The maintainer integration decision accepts these scenarios:
- Working reviews use an exact verified pushed head without moving the author's branch, index or FETCH_HEAD.
- Automatic ships keep one reviewer active and coalesce later pushes to the newest observed head.
- Wait returns task-qualified report, review and observed CI events; --all retains the previous barrier.
- Manual reports retain no-CI-read behavior, inspector receipts are independent and merging remains the person's.

```openspec-delivery
{
  "version": 3,
  "repository": "timurproko/crew",
  "change": "crew-event-loop",
  "sourcePr": 40,
  "archive": "openspec/changes/archive/2026-12-12-crew-event-loop/",
  "acceptanceManifest": "openspec/changes/archive/2026-12-12-crew-event-loop/acceptance.md",
  "finalizedDate": "2026-12-12",
  "specBaseSha": "8cab4de7dca537fbf76e5ae264c8756c9d8d6130",
  "acceptanceScenarios": [
    "Working reviews use an exact verified pushed head without moving the author's branch, index or FETCH_HEAD.",
    "Automatic ships keep one reviewer active and coalesce later pushes to the newest observed head.",
    "Wait returns task-qualified report, review and observed CI events; --all retains the previous barrier.",
    "Manual reports retain no-CI-read behavior, inspector receipts are independent and merging remains the person's."
  ],
  "archiveDigest": "d736569d9a03548bab005a07562215bc53f7503743f98d2526a1ccaa8f686223",
  "specDigest": "83f98e6c3aec2ec59977feb847e947f0bf9a65469e516570a438e22dc2143b18",
  "tasksDigest": "34d7fa4687611cf6291cd65c3e6cc677825addb59afd882575a0a063c930c566",
  "evidenceDigest": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",
  "knownGaps": []
}
```
