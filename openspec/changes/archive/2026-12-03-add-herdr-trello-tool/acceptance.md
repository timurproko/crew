# Conditional implementation acceptance

Verdict: accepted only when an authorized human directly merges the containing exact pull-request head after required current-head validation, explicitly asks the active agent to execute that protected exact-head merge while it is currently eligible, or personally enables native auto-merge for the unchanged head and GitHub integrates it after validation succeeds.

The maintainer integration decision accepts these scenarios:
- Installed Trello is listed with an offline help probe and no fabricated CLI version.
- All three agents receive installed-only, help-first guidance with scope and untrusted-text warnings.
- Missing Trello directs setup to its Herdr plugin, not npm or the Crew plugin.
- Generated coordinator guidance and the README explain optional Trello access without granting authorization.

```openspec-delivery
{
  "version": 3,
  "repository": "timurproko/crew",
  "change": "add-herdr-trello-tool",
  "sourcePr": 33,
  "archive": "openspec/changes/archive/2026-12-03-add-herdr-trello-tool/",
  "acceptanceManifest": "openspec/changes/archive/2026-12-03-add-herdr-trello-tool/acceptance.md",
  "finalizedDate": "2026-12-03",
  "specBaseSha": "a38382553813e085096effe7a7f6edcb789e14b3",
  "acceptanceScenarios": [
    "Installed Trello is listed with an offline help probe and no fabricated CLI version.",
    "All three agents receive installed-only, help-first guidance with scope and untrusted-text warnings.",
    "Missing Trello directs setup to its Herdr plugin, not npm or the Crew plugin.",
    "Generated coordinator guidance and the README explain optional Trello access without granting authorization."
  ],
  "archiveDigest": "007339c08da1afcebfc9443ea833d40d5ed1e2337228d3eb59033ac9dc9ef846",
  "specDigest": "bd8e6eb5c6736c7c8cd40cf9d2fdf425fd24427d88e2ef2ad530563cb8d470a1",
  "tasksDigest": "5a3e520499d7e3878efad0d3a2de781febed05f7451fe6c57186a7d09f468248",
  "evidenceDigest": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",
  "knownGaps": []
}
```
