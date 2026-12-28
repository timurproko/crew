# Conditional implementation acceptance

Verdict: accepted only when an authorized human directly merges the containing exact pull-request head after required current-head validation, explicitly asks the active agent to execute that protected exact-head merge while it is currently eligible, or, only when delivery policy permits it and repository auto-merge is enabled, personally enables native auto-merge for the unchanged head and GitHub integrates it after validation succeeds. The native auto-merge route does not apply to pull requests changing `.delivery/repo.json` or the repository skill catalog.

The maintainer integration decision accepts these scenarios:
- Typed desktop edits and restore respect the same checked revisions and private backup transaction as dispatch conversion.
- Passive catalog reads do not renew credentials or call models, and failed discovery retains configured choices.
- Managed starts use only eligible approved choices, refuse unverified resume, and preserve the existing launch route for homes with no saved preference.

```openspec-delivery
{
  "version": 3,
  "repository": "timurproko/crew",
  "change": "crew-models-contract",
  "sourcePr": 54,
  "archive": "openspec/changes/archive/2026-12-28-crew-models-contract/",
  "acceptanceManifest": "openspec/changes/archive/2026-12-28-crew-models-contract/acceptance.md",
  "finalizedDate": "2026-12-28",
  "specBaseSha": "8b36dd8f430dbbf031da6e4280164f8acab0a182",
  "acceptanceScenarios": [
    "Typed desktop edits and restore respect the same checked revisions and private backup transaction as dispatch conversion.",
    "Passive catalog reads do not renew credentials or call models, and failed discovery retains configured choices.",
    "Managed starts use only eligible approved choices, refuse unverified resume, and preserve the existing launch route for homes with no saved preference."
  ],
  "archiveDigest": "52594ee4809c1ce16b4213d27cd8212d779c7c1a2ab4c9999c965d1aea6dbcf9",
  "specDigest": "856b68a2329ad056b2e8e367da95b977dabcd6f94b80d4cb171568aebabc01cf",
  "tasksDigest": "71344a30326724a05b95e8adb2f10cd6ad2544883b81343aab43113f09cf5614",
  "evidenceDigest": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",
  "knownGaps": []
}
```
