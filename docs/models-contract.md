# Models desktop contract (v1)

Crew owns per-home policy. Herdr runs commands on the selected machine, as the same local user, with that machine's **existing absolute Crew home**. Dispatch is independent of terminal ownership and may be edited while a coordinator is using the home. Only `launch` needs a Core terminal. No operation changes running workers; policy affects the next selection or explicitly requested coordinator start.

## Commands and replies

All commands except interactive launch return one UTF-8 JSON object on stdout. Examples below show selected fields; ordinary replies also include `version:1` and `ok:true`. Unknown capabilities or version mismatches mean unsupported, not an empty policy. Keep unsupported, offline and refused machines distinct. No probe creates or selects a home.

| Command (after `crew`) | Example answer (selected fields) |
| --- | --- |
| `config dispatch --capabilities --json` | `{"capability":"dispatch","version":1,"explicitHome":true,"byteLimit":262144}` |
| `config dispatch read --home HOME --json` | `{"revision":null,"policyVersion":"missing","policy":{"global":{"default":null,"roles":{},"projects":{},"rules":[],"levels":{},"sharedQuota":null},"coordinators":[],"coordinatorLaunch":null},"projects":["demo","crew:self"]}` |
| `config dispatch catalog --home HOME --json` | `{"revision":null,"refresh":null,"accounts":[],"quota":[]}` plus `harnesses`, `providers` and `models` |
| `config dispatch catalog --home HOME --json --refresh` | `{"refresh":{"a1":"refreshed","pi":"missing-harness","claude":"refreshed"}}` plus the current catalog |
| `config dispatch preview --home HOME --json --input edits.json` | `{"revision":null,"policyVersion":1,"changed":true,"policy":{"…":"typed prospective policy"}}` |
| `config dispatch apply --home HOME --json --input apply.json` | `{"revision":"<new revision>","backup":"<home-local backup ID>","changed":true}` |
| `config dispatch read --home HOME --json --backup ID` | `{"historical":true,"revision":"<old revision>","policyVersion":"legacy"}` plus the old typed view |
| `config dispatch restore --home HOME --json --input restore.json` | `{"revision":"<old revision>","backup":"<displaced-state backup ID>","changed":true}`; the new revision is null when restoring absence |
| `coordinator inspect --home HOME --json` | `{"revision":null,"running":{"state":"unowned","harness":null,"model":null,"effort":null,"accountRef":null,"source":null,"observedAt":null,"reason":"no-owner"}}` |
| `coordinator plan --home HOME --json` | `{"mode":"legacy","candidates":[],"next":null,"blocked":null}` plus `revision` and `running` |
| `coordinator launch --home HOME --expect REVISION --new --choice CHOICE_TOKEN` | The chosen harness takes over interactive input/output; Crew does not emit a success JSON object. |
| `coordinator launch --home HOME --expect REVISION --resume SESSION` | `resume-unverified: Crew cannot verify that exact session and login in its original store; use the harness’s native resume after checking both.` |

`HOME` is a drive-qualified or POSIX absolute path. `--input -` reads stdin; otherwise pass a file. Requests, policy bytes, cached catalog and replies have a 256 KiB limit. Catalog observations, changes, arrays created by edits, and subprocess output and time are bounded. Invalid UTF-8, duplicate keys, newer versions, nonlocal or redirected dispatch storage and stale revisions refuse. Backup IDs and revisions are opaque tokens; never log or move them between homes. Retain the source revision with a draft. After an ambiguous mutation, reload before deciding whether to retry. Unknown metadata stays on disk but is not returned. Local setters do not bypass OS filesystem permissions or grant work control.

## Coordinator-only CLIs

Codex CLI (`codex`), OpenCode (`opencode`) and GitHub Copilot CLI (`copilot`) can be coordinators, never workers. `--capabilities` names them in `coordinatorHarnesses`. The catalog keeps their rows out of `harnesses` and `models`, which clients also use for workers:

- `coordinatorHarnesses`: `{harness, available, efforts}`, plus `effortReason` where the CLI has no effort control. A client's full coordinator list is `models` rows plus `coordinatorModels`.
- `coordinatorModels`: `{harness, provider, model, coordinator}`, plus `saved: true` on a saved choice and `efforts` only where the model's differ from its CLI's. `coordinatorReasons` maps each `coordinator` code that is not `supported` to one sentence. `model-list-unavailable` on a saved choice means there is no full list to judge it against.
- `coordinatorRefresh` reports discovery like `refresh`.

Every model the CLI reports is offered; Crew adds no curated set. Listing needs an explicit `--refresh` or an apply of a choice on that CLI, sends no prompt, and keeps the last list when it fails. A listing that succeeds with no models replaces it. An uninstalled CLI's list is dropped; only its saved choices stay, as `missing-harness`.

The coordinator lists take only the room the rest of the reply and of the 256 KiB snapshot leaves, so they can never break either. Saved choices go first, then each CLI in turn; `coordinatorOmitted` counts rows left out of a reply per harness. Verdicts use the full live list, and a cut snapshot never proves a model absent.

| CLI | Models from | Provider | Effort | Signed out when | Start |
| --- | --- | --- | --- | --- | --- |
| `codex` | `codex debug models`, hidden entries excluded | `openai-codex` | what each model reports, `low` to `max` | `codex login status` says not logged in | `codex --no-daemon -c model_provider=openai -m ID [-c model_reasoning_effort=E]` |
| `opencode` | `opencode models --standalone` | as listed, `openai` named `openai-codex` | Auto only: no effort option for an interactive start | it lists no model of that provider | `opencode mini --standalone --model PROVIDER/ID` |
| `copilot` | the model list in `copilot help config` | `github-copilot` | `off` (sent as `none`) to `max` | no GitHub token variable, an empty `loggedInUsers` and no `gh` CLI login (`gh auth token` exit status; its output is discarded) | `copilot --model ID [--reasoning-effort E]` |

- **Billing.** Codex and OpenCode use their own OpenAI login, which may be a ChatGPT subscription or an API key billed per use. Crew does not choose or check which.
- **OpenCode** starts its minimal `mini` interface, the interactive one that takes a model.
- **Copilot** lists the models its installed version knows, not what the account is entitled to; a model can still be refused after start. `COPILOT_PROVIDER_*`, `COPILOT_MODEL` and `COPILOT_ALLOW_ALL` are removed for the start.
- `--no-daemon` and `--standalone` keep commands in a process that has the launch terminal's identity.
- Crew adds no approval, sandbox or trust flags; the CLI asks the person, including before `crew` writes outside the coordinator folder.

Preview and apply refuse a newly chosen preferred choice (or a kept one whose effort changes) or a new backup that cannot run, with `unsupported-coordinator`. Other saved choices stay editable, and `plan` skips it with `missing-harness`, `signed-out`, `model-not-listed`, `model-list-unavailable` or `unsupported-effort`. Preview, apply, plan and launch run the listing commands above for the saved new CLIs, falling back to the last refreshed list. An older Crew refuses a whole policy that names one of these CLIs, so clear the coordinator choice before rolling back.

## Typed edits

Preview takes `{ "changes": [...] }`. Apply takes the same array plus `"expect"` set to the preview's exact **source** revision (null for missing). Restore takes `{ "expect": "<current revision>", "backup": "<backup ID>" }`. Restore writes through the same transaction, saving the displaced state. If first publication was interrupted after creating the new file but before unlinking its staged name, `read` may return `recoveryBackup` with the verified original-absence backup ID. Read does not write. The next revision-checked mutation unlinks only that proven duplicate private stage under the writer lock; other hard links still refuse. An existing legacy file can be converted without any other edits using sole change `{ "op": "convert" }` (the same byte-preserving conversion as `dispatch-migration`). Other first edits can create v1 from a missing file or adopt a legacy file directly. Neither invents a coordinator choice. Preview does not take a lock or write. Apply repeats validation under lock against exact bytes. Direct editors that ignore the writer lock can still race the final filesystem operation.

```json
{
  "changes": [
    { "op": "set-list", "scope": { "level": "hard", "project": "demo", "role": "ship" },
      "list": { "effort": "medium", "profiles": [{ "harness": "a1", "model": "openai-codex/gpt-6.2-sol", "floor": 40 }] } },
    { "op": "set-coordinator-launch", "value": { "preferred": "auto", "effort": "auto",
      "backups": [{ "harness": "a1", "provider": "openai-codex", "model": "gpt-6.2-sol" }] } }
  ]
}
```

- `set-list`: `scope` has optional `coordinatorRef`, `level` (`hard`, `simple`, `on-demand`), `project`, and `role` (`scout`, `ship`, `review`, `fix`). Omitted dimensions mean the default at that dimension; no `level` means Normal. Lists have `profiles` and optional `effort`. Null list removes the override; an empty optional list inherits as in worker dispatch. Rows accept `harness`, optional `model`, `effort`, `floor`, `quotaFamily`, and Claude-only `accountRef`. Omit a field or use null where the view shows null; Auto row effort inherits list effort. A1/Pi worker IDs include the provider prefix, coordinator IDs use a separate provider. A null Claude worker account preserves normal worker expansion rules, not a coordinator login instruction.
- `set-rule`: optional `coordinatorRef`, one-based `number`, and `rule` containing `when`, optional `why` and `use` (the same list shape). Edit text or list independently; add the next numbered rule. Null rule deletes only the last rule to avoid renumbering. Creative work is rule 1, not a separately saved list.
- `create-coordinator` with `accountRef` and a nonempty `default` list; `remove-coordinator` with `accountRef` (removes its dependent overrides); `set-shared-quota` with optional `coordinatorRef` and `value` boolean or null.
- `set-coordinator-launch`: `value` is null (return to legacy), or `preferred`, `effort` and ordered `backups`. A choice has `harness` and `model`, plus `provider` for every harness but Claude, or an exact `accountRef` for Claude. Every new Claude row needs an exact saved account. A legacy `accountRef:"auto"` stays readable but is skipped: **Pick a Claude account for the coordinator**. `preferred:"auto"` follows the explicitly approved list order; it never chooses a Claude account. There is no import of arbitrary command lines, environment, flags or prompts; Herdr may translate recognized fields from a chosen profile into this typed edit after confirmation.

Do not submit normalized effective worker selections as the stored lists. Preserve the configured order, especially on-demand indexes and numbered rules. The policy response shows explicit lists, role and project overrides, and rule positions. Built-in defaults and inheritance are described in [model policy](model-policy.md). Rows without saved effort/floor keep Auto/no floor. Detected account selectors are home-local references, not authority to start a conversation. Only the catalog's `accounts[].label` is display text: local part when unique, disambiguated on collision. Do not copy labels into command lines, logs, analytics or settings. Account-like text in free-form rule displays is redacted; unchanged redacted text is not written back over the original. Custom IDs containing a known login, with or without separators, are masked in saved policy, omitted from the catalog and refused in edits. Exact curated public provider/model pairs and ordinary version tags such as `model@20250514` remain valid.

## Catalog and Usage

Passive catalog reads policy plus saved-login inventory and cached model observations. On Claude it inspects modern account filenames only, never credential bytes. It does not run the switcher's `list` (which can import older credentials), `refresh`, `seed`, login, a model request, or a quota-axi poll. Open Usage or the switcher to adopt older accounts explicitly. A1/Pi provider login is marked `provider-managed`, not a pinnable Claude account. Explicit refresh runs the installed A1/Pi `--list-models` (including GitHub Copilot when reported) with timeouts of 6 seconds for A1 and 2.5 seconds for Pi. It trusts their locally installed code and configuration and may load their extensions. For Claude Code, refresh uses a bounded 2.5-second SDK initialization in safe mode and keeps only supported model IDs, not account metadata. It sends no prompt and does not start a chat. Current installation, dated discovery, built-in suggestions and policy provenance are separate from entitlement and coordinator support. Harness observations take precedence over matching built-in suggestions. If listing fails, the last observations and saved choices stay visible alongside the built-in suggestions, including the Claude 5.x family. A date or missing probe alone does not prove a model was removed.

If Herdr's local Usage integration already has exact-choice evidence, pass it on explicit refresh with `--evidence-file FILE` (`-` also works). Crew does not read raw quota files or assume that a multi-lane provider report belongs to the selected login. Send only attributable, effective quota and sign-out/model-availability facts, not raw windows or identity. Envelope: `{ "version": 1, "observations": [...] }`. A row is `{harness, provider, model, accountRef, observedAt, status, remaining}`. Use the catalog tuple (Claude provider `anthropic` or null); Claude requires its opaque ref, A1/Pi use null. Use UTC ISO observation time, `ok` with `(0,100]`, `exhausted` with `0`, or `signed-out`/`unavailable` with null. Facts older than two minutes or too far in the future do not stand in for live credentials/quota. Omitted rows are unknown; a refresh with evidence replaces the prior observation set. Without external evidence, there is no automatic login/entitlement or quota read. Do not turn unknown into signed-out, exhausted, or green. Account add, sign-in and broader plan details stay in Usage and the harness or switcher.

## Inspect, plan and Start Crew

Inspect is owner-bound and passive. It reports `live`, `inactive`, `unowned` or `unknown` independently of parsing the policy; `policyReadable` only reports whether its byte snapshot was accessible. A current verified Claude account may be returned as an opaque ref. Never infer live model or effort from the policy or profile: Core has no authoritative fields for them in this contract. Plan does not grant ownership. A managed plan returns ordered `candidates`, each with `status` (`next`, `standby`, `skipped`), `reason` and `quota`; `next` is a zero-based index or null. `choiceToken` binds that exact choice to the home and revision, or is null when no choice is eligible. Keep the token with the displayed choice; do not generate or substitute it. `blocked`, if set, supplies a stable `code`, sentence and UI `action`. A pin precedes only explicitly approved backups; duplicate tuples are removed. Coordinator choices never use the running account, terminal labels, or switcher session records. A Claude row without an exact account is skipped with **Pick a Claude account for the coordinator**. The first eligible approved backup can be planned in order, even after `crew end`. Unknown quota keeps order. Known exhausted, rejected or unavailable choices are skipped. Coordinator compatibility is deliberately narrower than catalog membership. Model or login changes do not switch a running session.

For `mode:"legacy"` keep today's full profile launch, including its arguments, executable mapping, resume and account behavior. Do **not** substitute a default agent for it. For `mode:"managed"`, run the fixed Crew launcher in the connected machine's new Core terminal, with presentation/shell settings but **without** old model, prompt, auth or resume flags. For a managed new launch, pass the displayed plan's revision as `--expect` and its token as `--choice`. Under admission, `launch` checks ownership, pending launch authority, revision and refreshed eligibility before entering an interactive harness. A live owner always blocks launch. If eligibility changes the selected choice, `plan-changed` requires showing a fresh plan rather than silently using a backup. A competing `crew start` cannot claim across managed launch admission; an ambiguous prior launch is never replayed automatically. The child starts in the coordinator folder and uses ordinary `crew start` ownership. Exact pin on Claude uses a compatible isolated account-switcher launcher. A1/Pi use fixed `--provider`, `--model` and optional `--thinking`; Claude uses `--model` and optional `--effort`, never worker permission flags. Auto effort omits the option. The launcher does not retry another model after spawning a process. An exited/uncertain terminal is not authorization to start a replacement.

`--resume SESSION` records explicit intent, not sufficient continuity proof. No supported adapter in v1 can verify the exact stopped session, login and local store together; managed resume refuses without opening a different chat. Native resume remains available outside this path, after explicit user verification. No “latest”, provider transfer, silent restart, or change to a running coordinator or worker.

### Stable errors

JSON refusal: `{ "version": 1, "ok": false, "error": { "code": "stale-revision", "message": "Stale dispatch revision; preview again. No file was replaced." } }`. `action` and `backup` are conditional. Interactive preflight uses one stderr line `CODE: sentence`; on child start, the harness owns the terminal and exit status. Don't interpret a harness's own stderr as a Crew contract reply unless it's the launcher's preflight.

| Codes | Meaning / client action |
| --- | --- |
| `invalid-arguments`, `invalid-input`, `invalid-change`, `invalid-revision`, `invalid-plan`, `limit-exceeded` | Correct the invocation or draft. Do not retry unchanged. |
| `invalid-home`, `home-not-found`, `home-not-initialized`, `invalid-registry`, `invalid-storage`, `io-error` | Fix home/OS access or layout; do not create or take over a home. |
| `invalid-policy`, `unsupported-policy`, `not-legacy` | Correct the file locally, update Crew, or reload the current version. |
| `unknown-account-ref` | Refresh the catalog on this home and choose an account again. |
| `stale-revision`, `dispatch-busy`, `backup-failed`, `verify-storage`, `invalid-backup` | Reload or inspect local recovery before retrying. Keep any returned backup ID. |
| `legacy-launch` | Keep the caller’s existing unmanaged launch path. |
| `owner-live`, `owner-unverified`, `coordinator-busy`, `terminal-required`, `terminal-unverified`, `terminal-busy`, `plan-changed` | Do not replay. Inspect the owner/terminal or obtain a fresh plan, then ask again. |
| `unsupported-coordinator` | The chosen Codex, OpenCode or Copilot choice cannot run; the message says why. |
| `claude-account-required` | **Pick a Claude account for the coordinator** (`pick-account`). Appears when editing a row without an exact account or when no eligible row remains. |
| `no-usable-choice`, `missing-harness`, `isolation-unavailable` | Show skipped candidate reasons; edit approved choices or repair the local harness. |
| `resume-unverified`, `launch-failed` | Inspect/read the exact session; do not start a new one automatically. |

## Herdr control wiring

| Preview control | v1 call or UI action |
| --- | --- |
| Machine picker, header refresh, Plugins / Close / Escape | Use the selected machine's capability probe and home. Refresh rereads the local view; keep any pending draft and its source revision. Navigation and discard confirmation are local. |
| Coordinator running line, How it works | `inspect`; join `accountRef` to catalog labels. Unknown fields stay unknown. |
| Coordinator model, account and effort, fallback editor with add/remove/reorder | `catalog` and `read` populate fields. Require an exact saved account for each Claude row; do not offer account Auto. Display any saved account Auto as skipped: **Pick a Claude account for the coordinator**. Model-list order and Auto effort are separate. Draft `set-coordinator-launch`; Apply previews and writes it. |
| Next start, skipped reasons, Start Crew | `plan`; render `next`, reasons and remedy. Route legacy unchanged or open a Core terminal and run `launch --new --choice CHOICE_TOKEN` with the token and revision from the displayed plan. Do not restart after changing preferences. |
| Worker levels, model rows, add/remove/edit, keyboard or drag move/copy, default and row effort, floor | Use explicit rows from `read`, choices from `catalog`, local draft `set-list` operations with precise scope. Remove overrides with null. Join recent exact quota evidence to rows, preserving stored positions and sorting below-floor choices last in the display of effective order. |
| Rules, Creative work, add/edit/delete; Overrides picker | `set-rule`, `create-coordinator`/`remove-coordinator`, scoped `set-list`; projects from `read`. Draft copies/inheritance in the UI; do not duplicate global fallback into a saved scoped list except on an explicit copy. |
| Model search, custom ID, Not in use, Jump | Filter catalog against the selected scope, retain saved IDs even if unlisted, use typed model entry for workers. Search and jump are local; no per-keystroke tool calls. |
| Accounts, account detail, refresh and Usage/sign-in controls | Show catalog labels and attributed quota. Explicit `catalog --refresh` for model discovery and an optional Usage evidence refresh. Usage owns remediation; it does not change policy unless the person applies a typed edit. |
| Original setup, reset, conversion, restore | Show `read` for the opening snapshot and `read --backup` for a retained conversion receipt. Use typed list/rule edits to reset selected drafts; explicit conversion uses `convert`. Restore is a separate expected-revision write, not a discard action. Never silently wipe overrides. |
| Apply, Discard | `preview` the typed draft, `apply` with its exact source revision, then reread. Discard only drops local draft state. Report stale plans and uncertain writes rather than auto-replaying. |
