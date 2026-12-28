# Conditional implementation acceptance

Verdict: accepted only when an authorized human directly merges the containing exact pull-request head after required current-head validation, explicitly asks the active agent to execute that protected exact-head merge while it is currently eligible, or, only when delivery policy permits it and repository auto-merge is enabled, personally enables native auto-merge for the unchanged head and GitHub integrates it after validation succeeds. The native auto-merge route does not apply to pull requests changing `.delivery/repo.json` or the repository skill catalog.

The maintainer integration decision accepts these scenarios:
- Normal and numbered rules keep the same candidates, quota order, and overrides before and after conversion.
- Empty Hard and Simple settings use scoped Normal; only an explicit pick uses an On demand row.
- Running workers keep their saved chains and quota preference when the current dispatch file changes or becomes invalid.
- Claude account Auto with no backups uses the current verified login or a single unpinned choice when the login is unknown.
- Stale or ambiguous conversions refuse; a successful conversion retains a verified private backup of the original bytes for restore.

```openspec-delivery
{
  "version": 3,
  "repository": "timurproko/crew",
  "change": "crew-models-policy",
  "sourcePr": 53,
  "archive": "openspec/changes/archive/2026-12-28-crew-models-policy/",
  "acceptanceManifest": "openspec/changes/archive/2026-12-28-crew-models-policy/acceptance.md",
  "finalizedDate": "2026-12-28",
  "specBaseSha": "1d4e07808b3509535e298ebab0965ac05cd6ea51",
  "acceptanceScenarios": [
    "Normal and numbered rules keep the same candidates, quota order, and overrides before and after conversion.",
    "Empty Hard and Simple settings use scoped Normal; only an explicit pick uses an On demand row.",
    "Running workers keep their saved chains and quota preference when the current dispatch file changes or becomes invalid.",
    "Claude account Auto with no backups uses the current verified login or a single unpinned choice when the login is unknown.",
    "Stale or ambiguous conversions refuse; a successful conversion retains a verified private backup of the original bytes for restore."
  ],
  "archiveDigest": "afa78ba18f9d8dc0e79b8d074ef3a3e9da1de03ebc08323f4a8436a8cafac7a1",
  "specDigest": "b18ad6fbccc41715e00c62a751006054fa20799d962d10966ea34925918b3e55",
  "tasksDigest": "5dfaa91d4fec3b9a305b961e2e97f9782b59c536907baceda2def07b207852ff",
  "evidenceDigest": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",
  "knownGaps": []
}
```
