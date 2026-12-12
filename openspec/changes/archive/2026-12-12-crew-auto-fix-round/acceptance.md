# Conditional implementation acceptance

Verdict: accepted only when an authorized human directly merges the containing exact pull-request head after required current-head validation, explicitly asks the active agent to execute that protected exact-head merge while it is currently eligible, or personally enables native auto-merge for the unchanged head and GitHub integrates it after validation succeeds.

The maintainer integration decision accepts these scenarios:
- New opt-in ships distinguish authoritative required results from unknown policy and optional failures.
- One durable combined packet preserves complete findings and failing-job links through a short guarded message.
- A second failed combined round stops automatic cycling without resetting the budget through manual commands.
- Head-qualified approval notices withdraw on pushes, reruns, explicit rework or unavailable evidence without merging.
- Legacy consent, manual reported waits, fleet output and independent reviewer cleanup remain compatible.

```openspec-delivery
{
  "version": 3,
  "repository": "timurproko/crew",
  "change": "crew-auto-fix-round",
  "sourcePr": 43,
  "archive": "openspec/changes/archive/2026-12-12-crew-auto-fix-round/",
  "acceptanceManifest": "openspec/changes/archive/2026-12-12-crew-auto-fix-round/acceptance.md",
  "finalizedDate": "2026-12-12",
  "specBaseSha": "bf11975c21c207d0e6531b32889488011350951d",
  "acceptanceScenarios": [
    "New opt-in ships distinguish authoritative required results from unknown policy and optional failures.",
    "One durable combined packet preserves complete findings and failing-job links through a short guarded message.",
    "A second failed combined round stops automatic cycling without resetting the budget through manual commands.",
    "Head-qualified approval notices withdraw on pushes, reruns, explicit rework or unavailable evidence without merging.",
    "Legacy consent, manual reported waits, fleet output and independent reviewer cleanup remain compatible."
  ],
  "archiveDigest": "3793747f0bbcf90d5154c6e538ff992257d3c3217a288c545ea1dedb9abb5792",
  "specDigest": "5cc667ccbede91d8f31b0f91ad670fe0c3b58591f6e931dfbbe4207501c5b66e",
  "tasksDigest": "3bff9d2c97d7520f6bd1db392a77d605fd7463854597be259aeb851e63cd3c14",
  "evidenceDigest": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",
  "knownGaps": []
}
```
