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
  "archiveDigest": "899188f4c20c4304ecf954d6e0d0060667773c1311e0cbcc09b6a8087a21b3ee",
  "specDigest": "c147b32c37b3c904a035100ceee53e6869bb87a30999ebabb1a3384399dd2894",
  "tasksDigest": "71344a30326724a05b95e8adb2f10cd6ad2544883b81343aab43113f09cf5614",
  "evidenceDigest": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",
  "knownGaps": []
}
```
