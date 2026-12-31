# Conditional implementation acceptance

Verdict: accepted only when an authorized human directly merges the containing exact pull-request head after required current-head validation, explicitly asks the active agent to execute that protected exact-head merge while it is currently eligible, or, only when delivery policy permits it and repository auto-merge is enabled, personally enables native auto-merge for the unchanged head and GitHub integrates it after validation succeeds. The native auto-merge route does not apply to pull requests changing `.delivery/repo.json` or the repository skill catalog.

The maintainer integration decision accepts these scenarios:
- A coordinator can run on Codex, OpenCode or Copilot with any model that CLI lists; workers stay on A1, Pi and Claude.
- A choice the CLI cannot run is refused on apply or skipped by plan with its reason.
- Catalog fields used by workers, and Claude, A1 and Pi coordinator behaviour, are unchanged.
- OpenCode offers Auto effort only, and its OpenAI login may be billed by API key.

```openspec-delivery
{
  "version": 3,
  "repository": "timurproko/crew",
  "change": "crew-coordinator-harnesses",
  "sourcePr": 58,
  "archive": "openspec/changes/archive/2026-12-31-crew-coordinator-harnesses/",
  "acceptanceManifest": "openspec/changes/archive/2026-12-31-crew-coordinator-harnesses/acceptance.md",
  "finalizedDate": "2026-12-31",
  "specBaseSha": "56c7a55308b68a8db1db340a9382e686ddd5a5ae",
  "acceptanceScenarios": [
    "A coordinator can run on Codex, OpenCode or Copilot with any model that CLI lists; workers stay on A1, Pi and Claude.",
    "A choice the CLI cannot run is refused on apply or skipped by plan with its reason.",
    "Catalog fields used by workers, and Claude, A1 and Pi coordinator behaviour, are unchanged.",
    "OpenCode offers Auto effort only, and its OpenAI login may be billed by API key."
  ],
  "archiveDigest": "90524df8435af930b3b34b336150f9b9d8dd4c6b45da7170c2a72eaf80f5d436",
  "specDigest": "9554040dd66d6412cf738ebabe3b3bf59f38c0b68f809e96eff19bc56ea8ac23",
  "tasksDigest": "2226343c9f1137612076c77fafa6eed6f93234bc6f75862291695eb6c87c0d1a",
  "evidenceDigest": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",
  "knownGaps": []
}
```
