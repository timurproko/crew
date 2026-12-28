# Crew model policy

`config/crew-dispatch.json` in an initialized Crew home remains the only settings file. A missing `policyVersion` means legacy dispatch; `policyVersion: 1` enables the fields below. A missing file still uses the built-in choices. Run commands against a disposable home when experimenting: this file and its backups can contain private saved-login references.

## Worker lists

`default`, `roles`, `projects`, `rules`, `shared_quota` and `coordinators` keep their existing meanings. Normal is the default with its role and project overrides; Creative work is rule 1, with its original `when` and position. `levels` at the root and inside a coordinator section accepts `hard`, `simple` and `on-demand`. Each level can have `default`, `roles` and `projects`, using the same project/role shapes as Normal. An omitted or empty level can be written as `{}`. Missing Hard or Simple uses scoped Normal; an unavailable nonempty chain never does. Matching coordinator sections never borrow from global lists. On demand only supplies a list to `--pick N`, based on the configured row number, not eligibility or quota order.

```json
{
  "policyVersion": 1,
  "default": [{ "harness": "pi", "model": "demo/default" }],
  "rules": [{ "when": "Creative work: naming and copy", "use": "a1" }],
  "levels": {
    "hard": {
      "projects": { "demo": { "roles": { "ship": {
        "profiles": [{ "harness": "a1", "model": "openai-codex/example" }],
        "effort": "high"
      } } } }
    },
    "simple": {},
    "on-demand": { "default": ["pi", { "harness": "claude", "model": "sonnet", "account": "sample@example.test" }] }
  }
}
```

A v1 list may use `{ "profiles": [...], "effort": "high" }` instead of a plain array. Within that wrapper an omitted row effort or `"auto"` inherits the list effort, then the harness default. An explicit row effort wins. A pick does not append other On demand rows or Normal. Explicit levels and picks check eligibility even for a singleton; legacy launches without either flag still skip singleton checks. As with other bases, explicit profile flags still work: a global accountless Claude row can expand within that row; a coordinator-scoped row is literal unless a deliberate CLI override applies.

```text
crew agents --project demo --role ship --level hard
crew agents --project demo --pick 2
crew spawn sample --project demo --pick 2 "Try a small variant."
```

## Next-start coordinator preferences

Optional root `coordinatorLaunch` never affects worker selection or the running coordinator. When absent, the launcher keeps its existing behavior. An example setting (the references are invented):

```json
{
  "preferred": { "harness": "claude", "model": "sonnet", "accountRef": "auto" },
  "effort": "auto",
  "backups": []
}
```

`preferred` is `"auto"` (follow a nonempty backup order) or one choice. Claude choices take `harness: "claude"`, `model` and a private exact saved-login `accountRef`. Only the preferred choice can say `accountRef: "auto"`. That uses the current *verified* Claude login, or one unpinned preferred choice when unknown. Backups are then used as exact choices in their approved order; a backup login is never combined with the preferred model. A Codex-only backup is valid. A1/Pi choices take `harness`, `provider` and a separate `model` (e.g. `{"harness":"a1","provider":"openai-codex","model":"example"}`), without `accountRef`. A pin precedes the backups and duplicate choices are attempted once. `effort` is optional: `auto` omits an override; explicit values are `off`, `minimal`, `low`, `medium`, `high`, `xhigh`, or `max`. Syntax alone does not certify coordinator support. For Claude Auto, the managed planner and launcher use fresh verified Core labels from the same local proof terminal, even after its owner ends. The passive resolver still returns an unpinned choice when identity is unknown; the managed launcher will not run it. It skips that choice, uses only an approved eligible backup or asks the person to sign in again or pick an exact account. See the [Models contract](models-contract.md) for catalog, inspection, planning and launch.

## Explicit conversion and restore

Preview is read-only. Substitute the revision and backup ID printed by Crew for the placeholders below. Apply and restore require the owning coordinator, affect this home only, and do not select or restart any worker. The preview revision identifies exact file bytes, including whitespace.

```text
crew config dispatch-migration preview
crew config dispatch-migration apply --expect REVISION_FROM_PREVIEW
crew config dispatch-migration restore BACKUP_ID_FROM_APPLY --expect CURRENT_REVISION
```

Apply adds the version marker and empty Hard, Simple and On demand settings, leaving existing list text and unknown metadata intact. It never writes coordinator launch choices or adds backups to their order. No file is created for a home with no existing dispatch file. Conversion and direct v1 reads refuse misplaced reserved keys with their field path (for example, `levels` inside `projects.demo`). Unknown metadata is kept. Ordinary unversioned reads retain their legacy behavior; resolve any reported placement before applying. Newer versions and stale revisions refuse. Backups are byte-exact and remain in private directories under `config/`; keep their IDs private and do not commit them. Restore checks the backup and saves the file it displaces. A failure leaves a recovery diagnostic and, after backup, the backup ID. Do not retry blindly after uncertain output.

The [Models JSON contract](models-contract.md) uses the same transaction for local typed edits and restore. Cooperating writers take the same lock. A direct editor or older writer does not: close the file in other editors before applying or restoring. Crew rechecks before atomic replacement and verifies the result, but cannot make rename an atomic compare-and-swap against a writer that ignores the lock. A detected newer edit is never overwritten by automatic rollback. Before using an older Crew, restore the original bytes if you need legacy-only settings; older versions ignore the new policy.
