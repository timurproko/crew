# Conditional implementation acceptance

Verdict: accepted only when an authorized human directly merges the containing exact pull-request head after required current-head validation, explicitly asks the active agent to execute that protected exact-head merge while it is currently eligible, or, only when delivery policy permits it and repository auto-merge is enabled, personally enables native auto-merge for the unchanged head and GitHub integrates it after validation succeeds. The native auto-merge route does not apply to pull requests changing `.delivery/repo.json` or the repository skill catalog.

The maintainer integration decision accepts these scenarios:
- Crew writes no GitHub labels on pull requests in any repository.
- Saved review verdicts still record the reviewed head and the approval state.

```openspec-delivery
{
  "version": 3,
  "repository": "timurproko/crew",
  "change": "remove-review-labels",
  "sourcePr": 52,
  "archive": "openspec/changes/archive/2026-12-24-remove-review-labels/",
  "acceptanceManifest": "openspec/changes/archive/2026-12-24-remove-review-labels/acceptance.md",
  "finalizedDate": "2026-12-24",
  "specBaseSha": "1566164705be5e6ebafd25118095230887c20b5d",
  "acceptanceScenarios": [
    "Crew writes no GitHub labels on pull requests in any repository.",
    "Saved review verdicts still record the reviewed head and the approval state."
  ],
  "archiveDigest": "8ff83e03a6194d5eefa35afc482071081e4f82d2a72f0f4fa2a4780437ca5d30",
  "specDigest": "d4c884c870e73e525664d912069b602abd453c307e88fb6ad77f1e14b1ac8d88",
  "tasksDigest": "e5ba9f9eb2c478ff8c22503ffd988dd8add9e33a5ad94339df6de6dc741e196e",
  "evidenceDigest": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",
  "knownGaps": []
}
```
