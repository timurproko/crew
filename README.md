# crew

A small, agent-agnostic orchestration tool on Herdr Core. One coordinator agent hands work
to worker agents, each in its own Core terminal and isolated git worktree, and collects
written reports. No watcher, hooks or background service: every command is one short Node
process that talks to Core through `hc`.

Crew began inside a fork of [Firstmate](https://github.com/kunchenguid/firstmate) (MIT)
and works with its companion tools.

Design history and earlier measurements: [`docs/plan.md`](docs/plan.md).

## Install

Requires Node.js 20+ and Git. Crew has no npm dependencies; no install step is needed.
To coordinate real workers, install Herdr Core with `hc` on PATH and an agent (`a1`, `pi`
or `claude`); the companion tools below are optional.

```bash
git clone https://github.com/timurproko/crew.git
cd crew
node crew.mjs --version
export PATH="$PWD/bin:$PATH"
```

Add the clone's `bin` folder to your persistent PATH to use `crew` from any folder.
PowerShell uses `bin/crew.ps1`; Windows batch callers use `bin/crew.cmd`;
POSIX shells (including Git Bash) use `bin/crew`.
The Herdr Crew plugin instead installs its managed clone at `~/.crew/core`.
All source files live at the repository root; the former nested source layout is not supported.

## Development

From the clone's root, run `node crew.test.mjs` (or `npm test`). The suite needs only Node
and Git, not Core, agents, optional companion tools or GitHub access. It uses temporary
homes, fake terminals and local repositories. No dependencies or lockfile are required.

## Layout on a machine

```
~/.crew/                the default crew home: crew.json, owner.json, backlog.md
~/.crew/core/           this repository, when installed from the Herdr plugin
~/.crew/coordinator/    the coordinator's rules (AGENTS.md, CLAUDE.md); the folder it starts in
~/.crew/tasks/<id>/     records only: task record, brief, report, Crew packets and a few named proof files
~/.crew/.worktrees/<id> workers' copies, on a machine without the shared delivery workflow
~/.crew/state/          update and crash records
```

A worker's copy is never inside the home: agents read instruction files from their folder
upwards, so a worker placed there loads the coordinator's rules and acts as a second
coordinator.

Temporary output (builds, clones, package snapshots, test output) goes in the copy's ignored
`.artifacts/` folder, never the task folder. `crew status` warns when a task folder reaches
256 MiB. `crew tidy` previews pruning closed task folders back to records and evidence
(16 MiB per file, 64 MiB per task); `crew tidy --apply` (the owner only) removes the rest. It always keeps
patches, diffs, Git bundles, Git repositories, anything `report.md` names, over-cap evidence and
anything it could not fully inspect, and names the reason each time. Then, for each delivery
project, it relays `delivery cleanup [--apply]`; apply waits while a task of that project still
holds a copy. `crew end` runs `crew tidy --apply` before releasing the home.
`coordinator/.lavish` and `coordinator/kept` are listed, never deleted. A folder under `tasks/`
without `task.json` is ignored with a warning, and returning a copy removes an empty Git
`index.lock` left before the machine's last boot.

## Commands

```
crew init [folder]                       create a crew home (default ~/.crew)
crew project add <name> <git folder> [--gate-skip <steps>|none] [--workflow delivery|plain] [--github-account <login>]   register a project   (crew project list)
crew project set <name> --github-account <login>   pin GitHub credentials without changing other settings
crew project remove <name>               forget a project with no unfinished tasks
crew start | crew end                    take or release the home for this session
crew config context-limit [positive-percent]   show/change owner-set context renewal limit (default 100)
crew config worker-space [combined|per-project]   show/change new-task space grouping (default combined)
crew config worker-space --capabilities --json   discover local worker-space-only setter v1
crew config worker-space --set-local <mode> --home <absolute-home> --json   set only this preference without terminal ownership
crew spawn <id> --project <name> [--kind scout|ship] [--type <type>] [--auto-review] [who] "<task>"
    who: [--agent a1|pi|claude] [--model <id>] [--effort <level>] [--account <claude account>] [--rule <n>] [--no-fallback]
crew agents [--role scout|ship|review|fix] [--project <name>] [who] [--json]   candidates and quota now, next choice marked
crew relaunch <id> [who] ["<why>"]       end the current session and hand over working, reported, stopped or failed work; copy stays
crew wait <id>... [--all] [--timeout seconds] [--no-fallback]   wake on any task/review/CI event; --all keeps the old report barrier
crew status [--all] [--json]             tasks, terminals and elapsed time; JSON also shows delivery kind, standby eligibility and recovery
crew status --json --discover-prs       opt-in, versioned GitHub read-only PR discovery before workers report
crew status --json --view fleet         minimal v1 fleet and PR-lifetime history; optional --discover-prs
crew tidy [--task-folders] [--apply]     preview pruning closed task folders and delivery cleanup; --apply (owner) removes
crew stop <id> [--force]                 ask the worker to leave
crew keep <id>                          opt this task out of automatic finish
crew finish <id> [--force]               close the task; return its copy and proved-merged branch now or later
crew done [<id>]                         (worker) my report is written
crew tools [--json]                      companion tools on this machine and what crew does with each
crew backlog [tasks-axi command...]      the durable list of work in this home (tasks-axi)
crew tell <id> [--rework] "<message>"    send a follow-up; --rework explicitly requests fixes
crew review <id> [who]                   review a working ship's pushed head or reported work alongside CI
crew land <id> [--title "<title>"]       push a ship task's branch and open a pull request, or record the one its workflow or gate opened
crew fix [who] "<problem>"               start a worker that repairs crew itself
crew selfrepair <id>                     check that repair and open its pull request
crew update | crew rollback              bring this machine's crew up to date, or back one step
```

The coordinator's rules are the home's `AGENTS.md` (`CLAUDE.md` points at it), written by
`crew init`. Any agent that can run shell commands can coordinate.

## How it works

- **Owner.** `crew start` records the calling Core terminal as the home's owner. Another
  session cannot control work while Core says that terminal is live, but may inspect or
  register projects. When it is gone, the next `start` takes over and is told which tasks
  were left unfinished. Refusals identify the crew home and its terminal, not a busy project folder.
- **Spawn.** Where the shared delivery workflow is installed, `delivery start` makes the copy and decides between a reused pool slot and a new folder (`<project>/.worktrees/<id>`); crew does not know which. Otherwise `git worktree add` (detached for `scout`, a new branch `<type>/<id>` for `ship`, where `--type` is `feature` (default), `fix`, `refactor`, `docs`, `test`, `chore` or `style`, as the shared delivery workflow names branches),
  a brief file, then one `hc run` with labels `crew.task`, `crew.home` and the Herdr
  space/tab labels. The agent starts with one instruction as its command-line argument
  ("read the brief…"), so nothing is typed into it.
- **Report.** The worker writes `tasks/<id>/report.md` and runs `crew done` from its own
  terminal. Its brief directs proof pictures and scratch to that same external task folder,
  not the working copy, and requires stopping disposable apps/servers it started before reporting.
  The task folder is an explicit output exception to the working-copy-only project-edit rule.
  `crew wait` reads the task file once a second.
  Every few seconds it asks Core about ended terminals, missing agents, quota/login stops on non-working screens, provider errors, idle workers, and questions or permissions that need a person, as described under work under way below.
- **Finish.** A worker still working is never closed without `--force`. A1 leaves through
  its integration API (`session.exit`, proven by `session-unavailable`); other agents are
  closed once idle. The terminal is removed; the copy's return can be postponed. The report
  stays, as do ship branches not proved merged.
- **Automatic finish.** After `crew wait` prints an exact `APPROVE` or `CHANGES NEEDED`
  reviewer report, it finishes that reviewer through the same guarded path. Questions,
  permission requests and busy reviewers stay open. The owning coordinator's `status`
  (including JSON/fleet), `start` and `wait` also finish idle ship tasks whose recorded
  PR is freshly verified merged, including squash merges with deleted source branches.
  GitHub must match the recorded PR, task branch and project repository (HTTPS, SSH and
  resolved SSH aliases identify the same repository). Reads allow 15 seconds and one retry;
  unreadable GitHub and an open PR produce distinct reasons. Merge proof does not depend
  on the copy: missing copies and slots leased to later tasks can finish without touching
  the folder; detached copies still require published-head proof and safe-return checks.
  Working tasks/turns, missing or unverified PRs, PRs closed without merging, and
  uncommitted source changes are left with one reason line. Reports and task folders
  stay; the backlog item moves to Done. `crew keep <id>` disables automatic finish
  for that task; explicit `crew finish` still works. Owning `start` and `status` also
  close reviewers whose `APPROVE`/`CHANGES NEEDED` report is already on disk (for example
  delivered in an earlier session, or whose terminal already ended); finish removes the
  ended terminal from Core so its space empties, and `crew wait` still prints the report.
  Owning waits also retry guarded cleanup of child reviewers whose verdict was delivered
  during their final busy turn; receipt consumption never suppresses that retry. Reported
  merged ships still receive guarded cleanup even when default wait or `--all` is already satisfied.
  Each automatic finish prints one
  cleanup line (JSON status sends notices to stderr), and repeated finish is harmless.
  Read-only inspectors never stop workers.
- **Postponed returns.** Start and finish sweep each waiting folder once, not once per
  historical task sharing a pool slot. Copy inspection/return leaves the placement gate
  free; only terminal transitions and short task writes acquire it. A saved fingerprint
  prevents unchanged folders being retried; changed files, history, refs or holders
  make them eligible again. The sweep rotates its starting folder and uses a ten-second
  admission budget. Once a folder is admitted, its fingerprint, safety checks and cleanup
  finish even past that deadline, so slow fingerprinting cannot repeatedly strand a clean slot;
  the next folder waits for another call. Source and ignored-inventory Git probes allow up to
  30 seconds each; history probes allow ten seconds and failed history reads keep the copy.
  `CREW_RETURN_SWEEP_MS` can lower the admission budget (milliseconds, capped at 10000).
  An interrupted return retains its receipt. Git and companion subprocesses inherit
  `GIT_OPTIONAL_LOCKS=0`, including delivery/treehouse's
  own Git probes, so read-only inspections cannot leave optional index-refresh locks behind.
  Dirtiness checks never use recursive `git status --ignored`: ignored roots come from an
  ignored-only clean dry-run, which preserves mixed source/output directories. Verified
  closed-PR source snapshots skip ignored inventory entirely until cleanup. Timed-out Git
  invocations also terminate surviving helper descendants: a process group on POSIX, or
  parent/creation-identity-checked child trees on Windows. Cleanup failures warn rather than
  claim success. An existing `index.lock` is reported with its path and blocks return,
  even under force; Crew never deletes it based on age. Verify that
  no Git process owns the lock before recovering it. Such a lock can also make delivery
  refuse an otherwise clean, available pool slot.
  Waiting copies containing only ignored/untracked `node_modules/`, `dist/`, `.artifacts/`
  or `build/` can return without force when HEAD is published in origin refs or covered
  by a freshly verified merged PR. Source edits, private commits, Git operations/locks
  and keep markers remain protected; existing verified closed-PR scratch rules still apply.
- **Reused pool slots.** A waiting record is void once its folder was leased again: another
  task record for the same folder was created or spawned after the record's `since`. Its
  contents belong to that later task, so crew clears the record (`copyReturnedWhy: slot
  reused by <id>`), removes nothing, and says so in one summary line; `--force` on such a
  task never touches the folder. Start and owning status run this pass, which also migrates
  existing homes. When delivery answers that the slot is already back in the pool (`a pool
  slot that no task holds (available)`), the copy counts as returned.

## Project registration

`crew project add` and `crew project remove` work from Settings or any local session,
without a coordinator terminal or home ownership. They never transfer ownership: spawning,
stopping, finishing and backlog changes still belong to the owning coordinator. The owner
sees a successful registration on its next command, without restarting its agent.

Registry edits use a short per-home transaction, rereading `crew.json` before atomic
replacement. On Windows, transient replacement/sharing errors retry for up to one second
while retaining the lock and temporary file; the destination is never deleted first.
The first `preparing` task record uses the same lock, so concurrent edits
cannot lose unrelated registrations or remove/repoint a project between lookup and spawn.
Removal and `--replace` still refuse unfinished tasks and finished tasks with copies waiting
to return; changing a path also requires `--replace`. Unreadable task references fail closed.

Project names use 1–40 lowercase ASCII letters, digits, dashes and dots, starting with a
letter or digit, or with one dot followed by one, with no consecutive dots or trailing dot.
The 40 characters include a leading dot. A dot folder such as `.xrbuild` can then be
registered next to the project `xrbuild`. Crew never puts a project name into a branch
name or a plain working copy's name; a delivery copy is named by delivery after the
repository folder. For example:

```bash
crew project add agentnumberone.dev D:/Git/agentnumberone.dev
crew project add .xrbuild D:/Git/xrbuild/.xrbuild
crew spawn inspect-site --project agentnumberone.dev "Inspect the site."
```

Invalid names explain the violated rule instead of printing only usage. Project names are
not task IDs: branches and plain working copies still use task IDs (`feature/inspect-site`,
for example), and delivery chooses its own copy or pool folder. Dots are never changed to dashes.

The separate Herdr plugin needs a follow-up to preserve dots when deriving a name from a
folder, accept dotted names in its `project list` parser, and update its naming text/tests.
Its quoted `node <tool>/crew.mjs project add <name> <folder>` and remove-by-ID calls need no
ownership workaround. It already displays crew's errors (sometimes prefixed with the chosen
folder). Until that app update, Settings may derive `agentnumberone-dev` or hide a CLI-added
`agentnumberone.dev`. Existing registrations are not automatically renamed. No Herdr files
are changed by this crew update.

All participating commands must use the updated tool; legacy binaries or direct file edits
cannot honor this protocol. Lock contention waits up to two seconds and names
`<crew home>/projects.lock` on refusal. New claims include an OS start identity and nonce;
placement-gated commands can reclaim a complete, provably dead claim after revalidation.
Live, unknown and legacy claims remain protected: retry first, and inspect an interrupted
transaction before any manual recovery. Crew never steals a lock based on age or a guessed-dead
PID. Registry format stays version 1.

### Machine-readable project kinds

`crew project --capabilities --json` (also `crew --capabilities --json`) advertises
`project-kinds` v1 without opening a home. `crew project list --json` returns the canonical
home and each project's authoritative `workflow`, `plain` or `gate` selection, with
`kindSource` (`explicit`, `legacy`, `detected`), `available` and separate `checkoutStale`
metadata; clients must not infer Plain from a missing legacy override. An automatic kind uses
the published-default snapshot that delivery allocates, not a stale registered checkout.
Thus a checkout behind published delivery instructions lists Workflow and `checkoutStale:true`,
and the next spawn uses Workflow too. Unresolvable automatic snapshots refuse rather than guess.

```text
crew project set-kind myworkflows --kind workflow --home C:/Users/me/.crew --expected-path D:/Git/MyWorkflows --json
```

This changes only an existing registration's `kind` field, preserving its folder, gate skips,
legacy overrides and unknown metadata. Expected-path checks refuse stale targets. The
`setKindLocal:true` capability permits this kind-only edit from a non-owning local session,
even while the coordinator is running; it never re-registers, takes over or changes existing
tasks. The next spawn reads the new selection without restart. The explicit kind wins over legacy detection; missing required
tools/remote refuse rather than silently falling back. This is a separate narrow local permission, not an extension of work-control authority. Spawn,
stop, finish, tell, relaunch, land, backlog mutations and end remain owner-only; add/remove
retain their existing independent registration safeguards. See [JSON contract, refusals and availability](docs/project-kinds.md).

### Multiline task descriptions

PowerShell callers can pass a here-string through `crew.ps1`; the native launcher preserves
newlines, blank lines, Unicode and quotes without forwarding task prose through cmd.exe.
The batch launcher refuses multiline spawn arguments (or an unverifiable batch command line)
before creating a shortened task. For batch callers or long descriptions, use a UTF-8 file:

```text
crew spawn inspect --project demo --agent pi --task-file C:/work/task.txt
```

`--task-file` replaces positional task text; missing, unreadable, invalid UTF-8 and empty files
or mixed file/positional input refuse before admission. Relative paths use the caller's current
directory. Internal line breaks are preserved in the task and brief; surrounding whitespace is
trimmed as with positional input. No task text is interpreted as shell syntax by the native launcher.

### GitHub account per project

Pin a logged-in GitHub.com account independently of the machine's active `gh` account:

```text
crew project add demo D:/Git/demo --github-account writer
crew project set demo --github-account writer
```

The setter changes only `githubAccount`, preserving the path and other project settings;
it does not take home ownership or restart existing workers. Crew's next operations and
new/replacement workers use the pin. Without a pin, Crew uses the logged-in account whose
login matches `origin`'s repository owner when available, otherwise normal `gh` authentication.
Re-registering with `project add` without the flag restores this default.

This applies to Crew's PR reads/discovery, review labels/approvals, land and Git network
operations. Workers resolve the same account locally and export `GH_TOKEN` and
`GH_HOST=github.com`, including for HTTPS pushes using the `gh` credential helper.
SSH pushes still use SSH keys. Crew never switches the active account or stores tokens
in task records, Core commands or reports. Only the login is saved. An unavailable
explicit pin refuses rather than falling back; run `gh auth login --hostname github.com`
and sign in as the named login. GitHub Enterprise account pins are not supported.

## Worker spaces

`crew config worker-space` shows the home's mode. The owning coordinator can set it with
`crew config worker-space per-project` or `crew config worker-space combined`. It is stored
as `workerSpaceMode` in the home's `crew.json`; absent means **combined**, today's shared
worker space. No hand editing or session restart is needed.

For same-user desktop callers, `crew config worker-space --capabilities --json` advertises
`worker-space-local-set` version 1. After a successful probe, use
`crew config worker-space --set-local per-project --home "C:/Users/me/.crew" --json`
(or `combined`) to change only this preference in that explicit existing initialized home,
including while another coordinator owns it or it is unowned. No terminal identity, Core
query, start/end or takeover is needed or permitted by this interface. Registry transactions
and all other ownership guards remain intact; missing/invalid homes refuse without creation.
See the [JSON, exit-code and home-validation contract](docs/worker-spaces.md#desktoplocal-setter-contract-version-1).
Plain `crew status` shows the effective mode for new admissions without sending a terminal
message or restarting the coordinator; changing the setting does not alter full or fleet JSON.
The fleet view independently adds the recorded task project described below.
Each local call confirms one home only; Herdr owns cross-machine preference application
and must keep unsupported, offline and refused homes distinct from successful ones.

A change applies to **new independent task admissions** only. Existing workers never move,
relabel or reshuffle; reviews, relaunches and automatic hand-overs inherit their task's
space, even after a mode switch. In per-project mode a new task first joins an occupied
Crew space whose live unfinished workers all belong to that project, including the old
combined space when it is project-exclusive. Mixed-project and empty spaces are not reused;
reported/closed/stopped/failed tasks and kept shells do not establish occupancy. If the home
already has both eligible spaces, its occupied canonical project space wins. With no eligible
space, the task requests its canonical project identity. Inspection uses task-owned local
terminals and validated labels, not headings; ambiguous or unavailable evidence refuses before
creating the task or copy. A combined join keeps combined placement labels and directory-derived
headings, even though the home's admission policy is per-project. An older other-project task's
inherited review or replacement can still return to combined; if it becomes mixed, later
independent per-project admissions skip it rather than moving anyone. Switching back sends new tasks
into combined even if their project already has its own space. During a spawn, placement
is frozen when its task is reserved: an already-admitted launch can start after a switch
using its saved placement. A shared per-home placement gate covers task reads, Core observation,
the decision and reservation. Placement-affecting task writers and terminal transitions use
that same gate, including the whole replacement gap, so admission cannot see a transient empty
space. Copy allocation stays
outside the gate; unpublished reservations cause bounded wait/retry rather than a duplicate space
request. Registry-only settings/registration remain independent and Core/copy operations never hold
the registry lock. Foreground placement acquisition waits up to ten seconds; admitted publication and the
worker's launch check allow up to ten minutes. Slow copy returns hold only a per-task return
lock, not the home-wide placement gate, so unrelated launches and reviews can proceed.
A denied launch check exits the terminal rather than opening an idle shell marked working;
`crew wait` records the ended worker as failed. At `crew start`, provably dead private gate
temporary directories are cleaned, and working tasks whose terminals ended are marked failed
with a relaunch command. Reports and live or unverifiable workers are retained; restart does
not silently rerun completed work or discard copies. Slow terminal transitions can still
require another command to retry. Preparation
records the spawner's PID and OS start identity: live/unknown allocators stay protected, while a
proven-dead reservation with no launch intent is automatically cancelled at admission, with
one warning; partial copy/allocator evidence remains for guarded `crew finish <id> --force`.
A possibly issued launch still refuses with the exact home-qualified recovery command.
Allocation failures with no copy or launch remove their empty task reservation, so exhausted
pools do not accumulate failed reviews or consume review IDs. Gate and task-lock recovery require OS-instance death proof, never an age/PID guess.
Every Core call first records a unique launch intent and sends its nonce with the terminal;
reconciliation can recover created-but-unacknowledged launches only by that recorded authority
and the exact identity tuple, never generic labels/cwd. The shell checks the generation before
starting its agent, so cancelled late requests cannot work in a returned/reused copy.
Follow-up delivery (`tell`) and wait recovery bookkeeping use only per-task locks, not
placement; wait also sleeps without the gate. Same-task terminal transitions still exclude
follow-ups, and a tell holds its task's lifecycle lock through message delivery, while
unrelated messages can proceed during a slow transition. Repeated
finish can clean a late owned terminal without deleting that copy again. See the detailed
recovery/receipt contract in docs/worker-spaces.md.

**Herdr dependency:** per-project grouping requests separate automatic spaces, but connected
nesting under the coordinator and exact project names require the compatible Herdr companion
update (herdr-app PR 88). Until installed, project spaces may not appear connected under the
coordinator, and headings may still come from working-copy directories. Combined remains
the default. The setting does not change Herdr's separate connection preference.
Crew never deletes a space itself. Finish removes only recorded task-owned terminals;
Herdr removes an automatic space when its last tab disappears. Another worker or a foreign
terminal/tab keeps it alive, including under force. End only releases the home, leaving
occupied spaces and task placement untouched. Same-named personal spaces and spaces on
other machines are not cleanup targets.

New per-project space titles use the repository folder's real spelling, not the command ID:
`myworkflows` registered at `D:/Git/MyWorkflows` requests `MyWorkflows`; `.xrbuild` keeps its
dot. Linked copies resolve the repository folder, never a pool's hash-bearing parent or slot
number. Project IDs in commands, task records and automatic space IDs stay unchanged. Combined
still omits a requested title. Existing occupied spaces retain their saved title when joined
or inherited; Crew does not rename them.

See [worker-space identity, inheritance and companion requirements](docs/worker-spaces.md).

## Agents

| Agent | Start | Leave |
|---|---|---|
| `a1` | `a1 "<instruction>"` | A1 API, graceful |
| `pi` | `pi "<instruction>"` | terminal closed when idle |
| `claude` | `claude "<instruction>"` | terminal closed when idle |

Adding one is a line in `AGENTS` in `crew.mjs`.

## Who does the work

Every Claude worker (scout, ship, review, fix, and after a hand-over or relaunch) runs in
Claude Code's `auto` permission mode with the usual `--allowedTools`, so a tool outside that
list, such as an MCP connector's, no longer stops it for a person. Where the installed Claude
Code or the account cannot start in auto mode, the worker runs in `acceptEdits` and the start
line (or the worker's screen) says so. There is no setting for it.

Worker selection is configured in `<home>/config/crew-dispatch.json`.
A *profile* names the agent program and optionally its model and effort; `default` is an
ordered list of them, `rules` pair a description of a kind of work with the profiles to use
for it, `shared_quota: true` turns quota reading off. Crew adds two things for a machine with
several logins: `roles` (a list per `scout`, `ship`, `review`, `fix`), and `account` on a
Claude profile.

```json
{
  "default": [
    { "harness": "a1", "model": "openai-codex/gpt-x", "effort": "high" },
    { "harness": "a1", "model": "github-copilot/gpt-x" },
    { "harness": "claude", "model": "opus" }
  ],
  "roles": { "review": [{ "harness": "claude", "model": "sonnet", "account": "me@example.com" }] },
  "rules": [{ "when": "A small mechanical edit", "use": { "harness": "claude", "model": "haiku", "effort": "low" } }]
}
```

- **A1 and Pi** choose their login with the model: `<provider>/<id>` is started as
  `--provider <provider> --model <id>`, so Codex and Copilot are two profiles of the same agent.
- **Claude accounts** are the logins saved by the account-switcher plugin (asked from its
  `session-dir.js list`; `CREW_CLAUDE_ACCOUNTS` names them on a machine without it). A profile
  with `account` is started through the plugin's launcher as that account. A Claude profile
  without one stands for every saved account, each a candidate of its own, with
  `CREW_CLAUDE_ACCOUNT` (what Herdr's account choice sets) first. This expansion applies to
  global lists and explicit account-less CLI overrides, not coordinator-scoped profiles below.
- **A floor** (`"floor": 50` on a profile) is the share of its quota, in percent, a profile
  keeps in reserve: once it is known to have less left, it yields to the next. It is not dropped but moved
  behind the others, so when everybody else is out it is still used and work goes on. The figure is the
  minimum remaining percentage of applicable effective availability from quota-axi: account-wide
  scopes and the model's or product's own bounds, not raw window percentages.
- **A project's own list.** `"projects": { "<name>": [ ...profiles ] }` (or `{ "default": [...], "roles": {...} }`) is used
  for that project instead of the general lists: for a project where an agent of the general list cannot work.
  `"crew:self"` names crew's own source, which `crew fix` works on. Order of precedence: the project's role list,
  the project's list, the general role list, `default`. `crew agents --project <name>` inspects it.
- **The list is a fallback chain, in the person's order.** Only a floor changes that order:
  normal and unknown quota come before below-floor candidates, preserving order within each
  group. Exhausted quota, rejected logins and missing programs are passed over, not forgotten.
  Unreadable quota is uncertainty, not an empty account. Candidates are deduplicated by agent,
  model and account; profiles differing only in effort or floor are one attempt, first wins.
- **Command-line choices.** `--agent` starts a clean profile. `--model`, `--effort` or
  `--account` alone adjusts the first selected profile, keeping its other fields. That choice
  goes first, with the selected list behind it. `--rule <n>` replaces the ordinary list with
  that rule's `use`; numbers start at one, and crew does not match `when` text to tasks.
  `--no-fallback` keeps one profile before Claude account expansion, so also name `--account`
  for exactly one Claude account. Without a configured list, spawn defaults to `a1`, review to
  `CREW_REVIEW_AGENT` or the author's agent, and fix to `CREW_FIX_AGENT` or `a1`. Configured
  project, role and default lists take precedence over these legacy defaults.
- **Quota** comes from quota-axi as it is. A profile's optional `provider` overrides the
  quota-axi family, not the launch program's `--provider` (that comes from the model prefix).
  One ordinary reading covers the candidates that
  spend from the machine's own logins (A1's are found through `PI_CODING_AGENT_DIR`). For each
  saved Claude account the plugin's helper writes that account's current login into an empty
  temporary folder (`session-dir.js refresh <account> --into <folder>`, which also rotates
  tokens that are about to expire, under the plugin's lock), quota-axi reads exactly that
  folder (`CLAUDE_CONFIG_DIR=<folder> quota-axi --provider claude --profile-only --json`), and
  the folder is removed. Ordinary initial selection skips quota and installation checks for
  one candidate; `crew agents` and hand-over check even one. `shared_quota: true` disables
  quota reads; so do `CREW_NO_QUOTA=1` and a missing quota-axi. Installation checks still apply
  when choosing among candidates or inspecting them.
- **While work is under way.** `crew wait` looks at a worker that is no longer working: when
  the last lines of its screen say it stopped on a limit or a lost login, the next candidate
  of the task's chain is started in the same working copy and told to go on from what is
  there (`git status`, `git log`, the report). The task keeps its id; its record holds
  `launch` (who works now), the complete original `candidates`, `chain` (untried choices in
  original order), and `fallbacks` (who stopped, and why). At hand-over, all untried choices
  are checked again, including those passed over earlier. Only the owning coordinator hands
  over automatically, unless wait has `--no-fallback` or `CREW_NO_FALLBACK=1`.
  The same happens when the agent is gone: the terminal is still there but Core sees no agent in it and no
  report was written (a crash at start, an agent that left). That counts only 45 seconds after the worker
  was started (`CREW_DEAD_SECONDS`) and when two checks in a row see it, since a starting agent looks the same,
  and only for agents Core recognises in a terminal (`a1`, `claude`).
  A terminal that actually ended without a report instead fails the task, without hand-over.
  Wait says "needs a person" when nobody else can work, or when the worker asks a question
  or permission, even with candidates left. A spawn with nobody usable gives the reason per candidate.
  `crew relaunch <id>` accepts working, reported, stopped and failed tasks. An explicit owner
  relaunch can resume an incomplete reported checkpoint without a dummy rework message; automatic
  recovery never reopens reported tasks. It ends
  the current session even if busy, without an idle test or `--force`; the copy stays. Without
  selection flags it uses the saved list and excludes every tried candidate. A selection flag
  rebuilds the list from current configuration and excludes only the current candidate.
  Terminal replacement is serialized with task writes: a concurrent wait discards observations
  of the previous worker, including its terminal ending, and follows the replacement instead.
  A replacement that reports before Core acknowledges its start waits for publication of its
  terminal; the old worker cannot report for it.
  For the older wait/relaunch race, loading a task with the exact terminal-ended failure can
  recover a working view when Core proves one live worker with this task's and home's labels
  in the same copy. Ambiguous workers or unanswered Core queries leave the failure unchanged.
  Status does not rewrite the record; the recovered worker's `crew done` saves its correct terminal.
  A provider or network error is different: after two consecutive Core `error` observations, crew sends a short message to continue from where the worker stopped.
  The first message waits 30 seconds from the first error observation; the second waits two minutes after the first message, and the third waits five minutes after the second.
  After three messages and two further error observations without recovery, the existing hand-over starts the next candidate with the last screen error as its reason.
  With nobody left, the wait ends with "needs a person" and says what was tried.
  Thirty seconds of observed working ends a stop and resets its retry allowance; a brief working flicker does not.
  Attempts and retry timing survive another `crew wait`, and a replacement worker gets its own allowance.
  Quota or login stops are still checked first and handed over immediately, without continuation messages.
  A worker that stays `idle` or `done` for two minutes while its task is still working and has no report gets one reminder to continue, or write the report and run `crew done` if finished.
  If it stays idle for another two minutes after the reminder, the wait ends with "needs a person" instead of sending repeated reminders.
  Reported tasks and idle workers with an existing report are never nudged; a `blocked` permission or question still needs a person immediately.
  Only the session owning the home sends recovery messages or hands tasks over, and `--no-fallback` or `CREW_NO_FALLBACK=1` disables both.
  Automatic messages are recorded as `nudges`, not coordinator follow-ups: they do not change task state, report stage, or `tells`.
  Each action prints one line for the coordinator to pass on to the person afterwards, rather than asking them to resume the worker.
  `CREW_RECOVERY_SECONDS` overrides the common delay unit (a non-negative number, default `30`): error delays are 1, 4, and 10 units, idle intervals are 4 units, and sustained-working recovery is 1 unit.
  Core checks normally remain five seconds apart; units below five seconds shorten checks too, down to 10 milliseconds, so tests can use `CREW_RECOVERY_SECONDS=0` while retaining the consecutive-observation checks.
- `crew agents` shows rows in original order and marks the next choice, not a sorted fallback list.
  Status JSON retains `standby` labels and `standbyStatus`: each remaining candidate's recorded status, note, `passedOver` and `checkedAt`.
  Status does not reread quota; an old task can only reconsider the chain it saved.
  `crew status` shows who works on each task, its current Core error state, and how many continuation messages that worker received.
  `crew status --json` also includes `nudges` history, the worker's `continuations` count, and its active `recovery` record.
  Neither status form sends recovery messages. Owning status may perform the guarded
  merged-task automatic finish described above. Only explicit PR discovery may publish
  the verified PR URL as terminal metadata (see below).

### Policy/content refusals need a person

A policy/content refusal is **not** a transient network error. For a current stopped
diagnostic such as `Codex error: This content was flagged for possible cybersecurity risk`,
the owning recovery-enabled wait sends at most one notice to preserve work and report the
refusal, **not** to retry or rephrase the request. If the refusal persists it returns
needs-a-person (exit 7), with the task, provider and complete diagnostic in one line.
An earlier continuation counts toward that allowance. Re-entering wait or a working flicker
cannot grant another notice or automatic quota/context replacement for the unresolved refusal.

Crew never automatically switches providers or relaunches because of a refusal. The
coordinator must pass the refusal verbatim to the person and **must not relaunch on another
provider on its own**. The person decides; existing explicit `crew relaunch <id> --agent ...`
remains available. No provider preference-order setting is added. Task/copy/source state,
saved dispatch, approval, reviewer head and fix budgets are unchanged by escalation. Automatic
combined fixes pause on unresolved refusals too; their delivery guard cannot turn a refusal
into another automatic repair request. Context renewal retains already prepared/delivered fix
packets, canonical messages and the existing failed-round budget without sending a duplicate.

Full/plain status exposes passive `policyRefusal` and `needsPerson` facts; raw JSON preserves
the exact diagnostic, while console control characters are visibly escaped rather than
executed. Provider names come from the reported diagnostic or recorded launch; ambiguous
upstreams are unknown, not guessed from quota configuration. Current supported examples are
in `docs/fixtures/policy-refusals.json`. Quoted/fenced examples, old refusal text while working
and a refusal superseded by a newer network diagnostic are not current refusal evidence.
Genuine questions/permissions require a person without an automatic answer. Non-owner and
no-fallback waits can report refusals but cannot send notices or persist recovery actions;
status never sends a notice and fleet v1 adds no reads or fields. Ordinary network retry
intervals and quota/login handovers remain unchanged for tasks without an unresolved refusal.

### Fresh context, same task

`crew config context-limit` shows the limit (default **100%**); the owner can set a finite
positive decimal percentage, for example `crew config context-limit 85`. Equality does not
trigger renewal. The owning recovery-enabled wait can renew an unfinished working task's
session of the **same saved profile**, even a singleton, after checking installation/quota.
It does not consume quota fallback or borrow a new coordinator policy. `--no-fallback`,
`CREW_NO_FALLBACK=1`, non-owner waits and reported tasks never initiate renewal.

Only recognized, current harness-owned Core status messages count, not transcript prose,
quoted examples or quota percentages. Unsupported formats remain unknown, not exhausted.
The currently supported synthetic wire formats and timestamp constraints are documented in
[the event-loop contract](docs/event-loop.md#context-renewal). This is not a general parser
for arbitrary customized agent footers; a renderer that does not publish that evidence will
not renew automatically.

Renewal retains the exact copy, unpublished commits, ignored output and all task metadata.
Busy uncommitted source defers until positive idle/done evidence rechecked after Git
inspection immediately before stopping. Git operations/locks,
unknown ownership or an unconfirmed stop never authorize another writer. Dirt appearing
while a busy clean worker stops needs a person. A durable `tasks/<id>/takeover-<nonce>.md`
links the original brief, latest report, canonical task/packet references and recorded PR
facts, and contains branch/HEAD, commits, dirty-file inventory and chronological coordinator
follow-ups. `crew tell` persists full messages and delivery receipts before sending, so
approvals and revised requirements survive renewal. Legacy tasks with follow-up counts but
missing canonical message text need a person instead of renewing with obsolete instructions. The replacement receives
only a short read-the-brief instruction, preserving long Unicode inputs outside Core's
command transport. Immediate repeated overflow without healthy context or a new commit
needs a person rather than a renewal loop.

Default wait returns one pending/completed/blocked context event; unchanged events are
receipt-deduplicated. `--all` prints events but keeps its report barrier. Full status adds
`context` (usage or null, limit), `handover` and `contextRenewals`, plus one plain-status
line; it never replaces a worker. Fleet v1 adds no context fields or terminal reads.

### Coordinator-specific worker lists

Add `coordinators` to choose a worker policy by the **owner coordinator's** Claude account,
not the worker's login. Keys are complete, case-insensitive email addresses. For example:

```json
{
  "default": [
    { "harness": "a1", "model": "openai-codex/gpt-x", "effort": "high" },
    { "harness": "a1", "model": "github-copilot/gpt-x" },
    { "harness": "claude", "model": "opus" }
  ],
  "coordinators": {
    "tymur.prokopiev@ameria.com": {
      "default": [
        { "harness": "claude", "model": "claude-opus-5-5", "account": "aicoder-de13@ameria.com" }
      ]
    },
    "masha.shmakova@gmail.com": {
      "default": [
        { "harness": "a1", "model": "openai-codex/gpt-6.1-sol" }
      ]
    }
  }
}
```

Here tymur's coordinator launches only the named Opus worker as aicoder; masha's launches
only the named A1 Codex worker. There is **nothing behind either one**: a scoped profile is
one candidate, even a Claude profile without `account`. Crew neither expands it into saved
Claude logins nor appends global defaults. An account-less scoped Claude profile uses the
normal launch-default login; name `account` for a specific login.

Every other coordinator uses the existing global policy (`default`, with the existing
project/role overrides): non-Claude coordinators such as Codex/a1 and pi, cloud or
unverifiable sessions, unknown accounts, and Claude accounts without a section. In particular,
`aicoder-de13@ameria.com` as **coordinator** uses global dispatch unless you add its own section.
Each selection explains that choice in one line; it never borrows another account's section.
Configs without `coordinators` keep their existing worker-selection behavior.

Each section requires a nonempty `default`. Optional `roles`, `projects` and `rules` have the
same profile shapes as above. Precedence is project role, project default, section role,
section default: review and fix never fall through to the global roles/default. Rules are
numbered within the selected section; a missing rule is an error, not a global rule lookup.
Optional `shared_quota` is a boolean, inheriting the root measurement flag when omitted.
Empty optional role/project lists mean no override. Invalid containers, fields, profiles,
roles, rules, empty defaults, nested coordinators or case-colliding email keys are refused
with the config field path, even in an unselected section.

Explicit flags still work on top of that list: `--agent` starts clean; model/effort/account
adjust the first profile; the selected list follows; `--rule` replaces the base. Only a
**deliberate account-less CLI override** (for example `--agent claude`) keeps today's saved-login
expansion; scoped config profiles behind it do not expand. `--no-fallback` still slices to
the first profile before override expansion, so add `--account` for one explicit Claude login.
`crew agents` prints the detected coordinator and selected section/list; `--json` adds
`coordinator` with terminal, harness, account, status, source, reason and section while
keeping stdout valid JSON. Its existing `source` identifies the final list, including the
coordinator path on a match. JSON represents an unknown account with null and its reason.

Scoped tasks save their complete selected candidates and quota-measurement policy. Quota/login
loss, a crashed worker and relaunch without selection flags use only that saved chain,
even after the coordinator changes account or the config changes; its diagnostic says
`saved task policy` rather than claiming the old account is the current coordinator. A singleton has nobody
to hand over to: crew says `Nobody can take this work now`, with the stop/no-other-candidate
reason, and keeps the working copy for a person. Relaunch with selection flags deliberately
rebuilds from the coordinator's current policy, excluding the current worker as before.
Removing `coordinators` restores global selection for new tasks; existing task chains stay
saved. Rolling back to an older crew also restores global selection for new tasks because
older versions do not understand this key.

### Coordinator identity

`crew start` records the owner terminal and non-secret identity/source metadata in
`owner.json`. New worker selection re-reads that owner's account-switcher metadata, so
changing the coordinator's account in the session picker takes effect without restarting
crew. An inspector's own account never substitutes for the owner's.

The authority is the switcher's API-verified identity: fresh `custom.claude.*` labels
on the owner terminal or `account-switcher-status.json` in its private `CLAUDE_CONFIG_DIR`.
Reports must be at most 60 seconds old (up to five seconds of future clock skew); switching,
conflicting, logged-out or unverified reports are unknown. The launch environment's
`CREW_CLAUDE_ACCOUNT`, the selected-account marker and `.claude.json` alone are not proof:
they can describe the launch login, an unconfirmed choice or stale engine memory. Crew
never reads credentials or switches the coordinator's login to discover its identity.
Non-Claude coordinators (a1/Codex and pi), cloud/unverifiable sessions and unknown accounts
use the global dispatch policy rather than guessing another account.

## Delivering a code change

How a ship task is delivered depends on the project. There are three kinds, and the kind is
decided once, at spawn, and recorded on the task so the worker's brief, `crew land` and
`crew status --json` agree (`deliveryKind`: `gate`, `workflow` or `plain`; `null` for non-ships).
An explicit project `kind` set through the JSON API takes precedence and refuses if unavailable;
the following precedence describes legacy registrations without that selection:

- **Shared delivery workflow.** The repository follows the `change-delivery` skill. A project
  counts as one when it was added with `--workflow delivery`, or, without that choice, when
  `delivery` is installed and the worker's copy carries the shared instructions (`delivery
  instructions` reports a match, or `AGENTS.md` has the template's header line, which also
  covers a repository on an older template), or contains the named
  `skills/change-delivery/SKILL.md` skill or a shared delivery caller workflow under
  `.github/workflows/`. This includes the workflow's own source repository, under any
  registered name. Herdr Add project calls the same CLI add without a workflow flag;
  automatic detection is rechecked against the allocation-source snapshot at admission, not
  frozen at add or reinterpreted after allocation. JSON listing uses that same resolver and
  reports checkout staleness separately. With delivery and origin this is published default;
  without origin it is committed local HEAD. `--workflow plain` turns that off, not a selected
  gate for legacy registrations. When a new repository signal appears, spawn prints one concise detection line;
  an explicit Plain choice remains Plain with an advisory. Detection never rewrites the
  registration or an older task's delivery records. Re-adding a project replaces its registration: omitted `--workflow` and `--gate-skip`
  choices are dropped, so repeat options you want to keep. The worker is
  told to follow the skill. A change that needs a plan is planned first as a draft pull request,
  then the worker stops and reports. Every report starts with `Plan: <link>` or
  `Implementation: <link>`, and `crew done` records that stage and link. The coordinator approves
  the plan itself (`crew tell <id> "approved, implement"`) and asks the person only about a
  decision that is theirs. `crew status` shows `plan awaiting approval`, `plan` or
  `implementation` without asking GitHub. `crew land` refuses a plan, and refuses while the copy
  has commits its pushed branch lacks (the worker pushes them). For an implementation it pushes
  nothing and opens nothing: it records the pull request (from the report's first line, else
  `gh pr view <branch>`) and moves the backlog item. When GitHub answers, it also prints draft
  or ready, plus ticked outcomes if `## Implementation` has checkboxes. No summary does not
  mean land failed. The repository's bot marks it ready; the person merges.
- **no-mistakes gate.** A project with the gate's remote and the `no-mistakes` tool installed
  is delivered by the gate; `crew land` only records its pull request. The gate wins over
  the workflow. Without the tool, crew uses workflow detection or plain delivery instead.
- **Plain project.** The task ends with commits on branch `<type>/<id>`. From there:

- `crew review <id>` starts a read-only task on that branch, usually `<id>-review` (truncated
  at the ID limit, numbered if taken). Use the printed ID. Its report starts with `APPROVE`
  or `CHANGES NEEDED`. An explicit `--agent` overrides a configured review list; the legacy
  defaults above need not choose a different agent from the author.
- `crew tell <id> "<message>"` pastes a follow-up into the worker's terminal and reopens the
  task. A still-working author commits requested fixes separately and continues the original
  assignment, reporting only when complete, blocked or out of context. A reported author
  rewrites its report and runs `crew done` again after addressing the follow-up. Refused when the worker is
  gone or is waiting for a person. Informational messages preserve unchanged head-bound
  approval. Use `--rework` for requested code changes; CHANGES NEEDED implies rework.
- `crew land <id>` pushes the branch to the project's `origin` and opens a pull request with
  `gh`, against the branch the project folder is on (or the default branch), with the first
  200 report lines followed by task, agent and commit-count attribution. If the machine is
  signed in to GitHub as the repository's owner among several
  accounts, that account is used. crew never merges a project's pull request.
- `crew review` and `crew tell` work the same way for a workflow project's implementation.

A workflow ship can also report its delivery in a shared small-change batch. Start the report
with `Implementation: <batch PR link>`. To identify items explicitly, including ones committed
outside the task branch, add one `Commit: <full item SHA>` line per item. GitHub must show
all listed commits in the same-repository `chore/small-batch-<YYYYMMDD>-<n>` PR into the
default branch. With no `Commit:` lines, Crew verifies the task tip saved by `crew done`
instead. Wait reviews and observes CI at the cumulative PR head; it does not send automatic
fix requests for a shared batch.
Land records a verified draft or sealed batch without pushing the task branch. Merged cleanup
still checks the local copy for private commits, uncommitted changes and other protections.

For plain projects with an existing open PR, `crew land` publishes clean committed repairs
to the same recorded branch with an ordinary push; it never opens another PR or force-pushes.
The worker must report again. PR/repository/branch identity and remote history are checked;
dirty, closed, ahead or diverged work is refused safely. No new commits is idempotent.
Workflow and gate land still publish nothing themselves.

For every kind, first land requires a reported worker, an existing copy, and clean tracked
and untracked files, even when it only records a link. An already-landed open PR can return early.
Land records the PR link, landed timestamp and backlog completion before any merged-task
cleanup, including a gate's PR URL resolved from its report. A workflow PR whose source
branch was auto-deleted can still land when fresh merged-PR head/history proof covers the
local head; branch absence alone never authorizes delivery. When land freshly verifies the
task's exact PR merged, it uses finish's guarded cleanup, including on repeated land, without implicit force. Busy workers, protected work or unrelated
terminals still prevent unsafe cleanup. Finish and merged-task land include one cleanup line
saying which ignored roots or local changes/scratch were discarded, or `discarded none` when
nothing was removed. A failed partial discard is identified as incomplete rather than reported
as a successful return; reports and unmerged branches stay retained.

### Parallel CI and review

Workers run only useful targeted tests, push through the project's publication path and
report immediately, without waiting for CI or the delivery bot. As soon as implementation
reports, publish/record the PR with `crew land` and start `crew review`: CI and review run
together. Explicit `crew review <id>` also accepts a working ship: it verifies the exact open
PR and reviews that pushed SHA, even if its author has dirty, ahead or diverged local work.
Review fetches objects without changing the author's branch, index or FETCH_HEAD and runs in
its own read-only copy. It never waits for passing checks or ticked outcomes.

Opt in at admission with `crew spawn <id> --project <name> --kind ship --auto-review "<task>"`.
New opt-ins save `autoFix.enabled=true`; historical `autoReview` tasks lacking that consent
remain review-only. For opted-in ships, wait evaluates effective classic/ruleset required
checks and GitHub requiredness for the exact PR head using the project's GitHub account.
Required producer identities and latest attempts must agree. Optional failures do not count;
unknown/denied/incomplete policy is unavailable, never an empty green allowlist. Proven zero
requirements is `none`, not a green-CI claim. Reads share a ten-second budget, two seconds per
request; status only shows saved facts and fleet v1 is unchanged.
The owning `crew wait` observes reports and pushed PR heads, starts one reviewer per task,
and coalesces newer pushes to the newest head while an earlier review finishes.
For new opt-ins, once review and required CI both settle, BLOCKING findings and/or failed
required jobs produce one durable combined packet in the external task folder. The packet
contains the head, PR, review report path, complete classified findings and failing-job links,
including explicit empty lists. One short message points the author to it; long Unicode and
quoted findings never travel on a command line. FOLLOW-UP findings are separate backlog work.
One automatic fix is allowed, followed by one delta review plus CI. A second failed combined
round needs the person and stops automated review/fix cycling; manual commands remain available
without resetting that budget. Repeated polls, reruns and worker replacements do not spend
another round. Missing or blocked authors retain a prepared packet, not a second writer.
Delivery intent is saved before send; a crash or ambiguous acknowledgment requires manual
reconciliation, never blind resend. A final live-generation/permission/head check narrows,
but cannot eliminate, the last-read/send race between GitHub and Core.
Head-covered approval plus green required checks wakes wait once with the exact SHA; proven
zero requirements produces a distinct “no required checks configured” notice. New pushes,
pending reruns, explicit rework or lost evidence withdraw the saved notice. Durable notices
and owner receipts survive restarted waits. FOLLOW-UP counts and the report path stay visible
for separate backlog work. These are not full mergeability certificates: drafts, review
requirements and other policy remain GitHub's/person's. Labels remain advisory; Crew neither
writes a Ready label nor merges or arms auto-merge. The person merges. Repeated
observations do not duplicate reviews. Plan reports wait for approval rather than automatic
implementation review. A failed/malformed reviewer needs attention, not an automatic retry loop.
No daemon runs: keep wait active and immediately re-enter it while work remains; status does
not schedule reviews. Manual commands remain available; merging remains the person's.
`crew wait a b` now returns when **any** selected task reports, fails, needs a person, or has
a child review/CI result; it names the task and head. Previously it waited for every ID to
settle, then printed reports; `crew wait a b --all` preserves that barrier. Unrelated working
tasks are not described as timed out on a successful first-event return. Actual timeout stays
exit 124; needing a person stays exit 7. Duplicate task IDs are harmless.

Owner wait remembers consumed automatic reports and child-review results across invocations,
so re-entering wait can reach later results instead of repeating an old automatic report.
Manual reported tasks remain immediately readable without CI reads. Inspectors do not consume
the owner's receipts or launch reviewers. Explicit reviewer IDs still work. Automatic ships
also observe exact-head check-run/status changes; names, results and available job links appear
on wait, but these observations do **not** certify required checks green or trigger rework.
No-check, failed-read and moving-head evidence is unavailable, not green CI. `--all` continues
observation while waiting for the original task-report barrier. Existing provider/quota/idle
recovery is unchanged. See [event-loop details](docs/event-loop.md).

The coordinator gathers CI failures and review findings, then sends both in one `crew tell --rework`
so one fix push covers them. Every finding is **BLOCKING** (the change does not do what it
claims, can lose data, or can get stuck) or **FOLLOW-UP** (wording, edge cases, polish).
Only BLOCKING findings cause CHANGES NEEDED and another round; queue FOLLOW-UP items with
`crew backlog add <id> "<finding>"` without holding the merge. The next review covers only the
fix, not unchanged work. After two rounds that still fail, tell the person.

A PR is ready to merge when review approved its head, or later head changes are covered
by the delivery-App rule below, and required checks are green. The Approved label alone
is not proof of green CI. Do not add scope to an open PR; start a new task. Dispatching the
delivery bot after approval is not part of this flow.

These rules are in the coordinator template installed into a Crew home. `crew update`
installs the new tool; the next `crew start` automatically rewrites the home's coordinator
instructions when the template differs, with no manual editing of existing homes.

### Terminal PR navigation

Crew publishes `crew.pr` (the full PR URL) on reviewer terminals when they launch and
on ship/fix terminals when a report, land or verified PR discovery learns the URL.
Replacement workers inherit known PR metadata; existing terminals are updated without
relaunching. Herdr can match a reviewer by `crew.kind=review` plus `crew.pr`, even though
its checkout branch does not identify the PR.

Ship/fix terminals also advertise `crew.round`, starting at 1. Each distinct review
reporting `CHANGES NEEDED` advances the ship's round once. `crew.finding` previews the first
line of that report's first classified BLOCKING finding, with whitespace collapsed,
control characters removed and a limit of 200 Unicode code points. No classified finding
means no preview. `APPROVE` clears the finding without resetting the round.

Ordinary `crew status --json` adds `reviewRound` and `lastFinding` per task from saved
state, even after a terminal ends. Ships/fixers without saved context default to 1/null;
scouts and reviewers use null/null. Fleet v1 keeps its exact minimal fields unchanged.
Optional terminal writes have a two-second timeout, no retries, and warn in one stderr
line on failure without failing the command or corrupting JSON stdout. They do not
change GitHub labels or delivery authority. Ordinary status never writes labels; owning status may finish merged tasks. Explicit
PR discovery may publish verified PR metadata to the task's recorded current terminal.

### Advisory review labels

After saving a launched reviewer, `crew review` best-effort adds the current activity label
(initially `🤖 Review`) to its implementation PR and removes previous verdict labels
(initially `🤖 Approved` / `🤖 Rework`). After saving `crew done`, an exact first-line
`APPROVE` or `CHANGES NEEDED` clears activity and opposite verdict labels and adds the
matching current verdict label. A fresh APPROVE also best-effort submits an idempotent native
GitHub APPROVE review bound to the reviewed SHA, carrying the report. Shared delivery accepts
these authorized native reviews as durable approval evidence. Its `delivery-review-v1` comments
are App-authored: Crew never impersonates that App. GitHub rejects self-approval and may deny
review access; Crew warns without undoing the local verdict or advisory label. In that case,
durable approval still depends on delivery's Approved-webhook capture or a distinct authorized
review credential; Crew cannot guarantee an App record using the PR author's credential.
Both hooks also remove assigned historical names, including
`🤖 Under review` and `🤖 Changes needed`, preserving unrelated labels. Malformed or missing
reports cause no label change. Before changing labels, each hook reads the PR state once
with a two-second timeout and no retries; a failed or invalid read warns and skips all writes.
Review start skips merged/closed PRs and prints that state. All hooks leave labels on
merged/closed PRs untouched, including late verdicts and abandoned reviews.
Workflow, gate and plain projects use the same hooks; Plan reports skip label operations.
Plain branches without a PR at review time still record review evidence, but skip labels.
Status never changes GitHub labels; explicit PR discovery may publish local terminal metadata.

Reviewers are given a fixed branch-head SHA, recorded as `reviewHead`. When the task has an
open PR, that SHA is the PR's head, not the local branch: a delivery bot may push a
finalization commit after the worker. Before launching, `crew review` fetches missing head objects
(`refs/pull/<n>/head` from `origin`) without moving author refs, index or FETCH_HEAD.
Ahead, diverged and dirty author copies do not block review of published work.
A working task requires a verified open PR; a reported manual task without readable PR
evidence retains local-head review. Only one reviewer can be active per task. A valid verdict records
`reviewVerdict` on both the reviewer and ship task: verdict, reviewed `head`, observed
`currentHead`, `stale`, `needsReview`, timestamp and reviewer ID (and PR link when known).
For a PR, that same state read supplies its current head. Approval is retained separately
from later findings. `CREW_DELIVERY_APP_SLUG` names the trusted delivery App (without `[bot]`):
GitHub author and committer must both match it. Approval covers later single-parent
`docs(openspec): finalize|refinalize <change>` commits limited to that change's active/archive
and affected spec folders, or App-owned clean base merges whose tree matches `git merge-tree`.
Without configured identity or verifiable proof, no bot exemption is granted. Other descendant
commits need delta review; a force-push away needs full review. Neither invents a negative verdict.
An unverifiable head warns instead of selecting Approved or fabricating CHANGES NEEDED.
Before a plain branch has a PR, the local branch head supplies the comparison. Reviewers
check out the fixed head, read the diff and run targeted tests where useful, never a full
local suite. Reports begin APPROVE or CHANGES NEEDED, then include a short **What I checked**
section even on APPROVE. Every finding is BLOCKING or FOLLOW-UP; only a BLOCKING finding
justifies CHANGES NEEDED. Delta review uses the last reviewed-to-current range (or retained
approval as fallback) and rechecks prior blockers against only the fix, excluding individually
verified delivery commits, not all spec paths. Rewritten approved history gets full review.
Plain
`crew land`, including a repeated land, checks the PR head against retained approval,
updates freshness and normalizes open-PR labels. The three semantic roles are **Build**,
**Review**, **Approved**, from one table: today's Build-role manifest name is still `🤖 Rework`
until the shared rename lands. Covered approval selects Approved immediately, even with
pending CI; non-covered work selects Build and needs delta/full review, never a fabricated
CHANGES NEEDED verdict. GitHub's checks show CI and its required check blocks merging.
There is no fourth stage or approval-waiting-for-CI chip. Status JSON exposes the saved
verdict; plain status says `needs another review` when recorded, without new GitHub reads.

A successful informational `crew tell` checks saved approval against the current PR head
without revoking it or changing stage assignments when coverage remains valid. An uncovered
new head needs another review and selects Build; unreadable head evidence warns without
inventing a verdict. Tell still reopens the worker and requests an updated report.
After a successful `crew tell --rework`, a tell following CHANGES NEEDED, or `crew relaunch`
of a ship task, existing managed assignments (including an active Review) are best-effort
replaced by the current Build-role name on an open PR. Recorded verdicts are explicitly
invalidated and marked as needing another review. No PR, no
managed assignment, or a merged/closed PR causes no label writes. Every label-setting hook
removes the other managed roles and historical aliases, even when added by hand; if a
removal fails, it does not knowingly add a conflicting label. Unrelated labels stay.

Before starting review, crew saves the prior unambiguous verdict's stable role on the
reviewer task. Stopping, finishing, observing terminal failure or exhausting handover
without a verdict removes Review and restores that role (using its current manifest name),
or leaves none when no role was saved. Cleanup waits for the last active local reviewer;
concurrent reviews inherit the original snapshot. A newer verdict or follow-up's Rework
is not undone. Cancellation during start lookups cannot re-add Review afterwards.

Names come from `labels/base.json` on the source repository's default branch. Set
`CREW_REVIEW_LABELS_REPO=owner/repository` to choose the source (default
`timurproko/MyWorkflows`). Each eligible, opted-in hook makes one signed-in GitHub API read
with a two-second timeout, omitting `ref` to select the default branch. The version-1
manifest's `labels` object supplies `name` and optional `previousNames` for stable keys
`under-review`, `review-approved` and `review-changes-needed`; missing history means an
empty list. Other metadata is ignored. Future names need not have a robot prefix. A failed
or invalid read uses built-in `🤖 Review`, `🤖 Approved` and `🤖 Rework`, with the two old
names above as aliases, and includes the fallback diagnostic in the hook's one warning line.
There is no disk cache; the next hook reads the source again.

All three definitions belong to the shared workflow; crew never creates or redefines them.
It uses signed-in `gh`, repository-variable read access and sufficient label-write access.
`DELIVERY_LABELS_ENABLED=false` opts out (case-insensitive, no whitespace trimming), before
any manifest read or label write. Failed label writes print
`review labels are not being written: <reason>` without changing task state or exit status.
The same reason is reported once per project/home, with a token-free deduplication marker
under `state/review-label-warnings/`, rather than repeated by every command. Successful label
writes with a manifest fallback or native-approval problem instead print a review-label warning. A missing current definition skips that addition but still permits
removals; crew never adds a historical name instead. Each write is attempted once; a start
hook stops writing once the reviewer is no longer working. There are no label retries,
network-spanning locks, pending label-state files or background sweeps. Prior-role and local abandonment evidence live on the task record.

An unobserved crash or failed cleanup can still leave activity labels for a person or the
shared workflow to reconcile. With two reviewers, the first verdict removes activity while
the other may still be running. Swaps are best effort, not atomic; a PR can close or its head
can move after the state read but before a write. Crew never reconciles labels added by hand
until a relevant command runs; GitHub-side exclusivity needs the shared workflow's label
job to remove the other managed roles on an open PR's managed-label event, resolving current
and historical names from the same manifest. Labels never gate delivery or imply GitHub approval.

## Companion tools

crew runs without any of them and uses each one that is installed. `crew tools` lists them
with their versions (or `installed` for a tool without a version command). The Herdr Crew
plugin installs the usual companions (Settings > Plugins > Crew); `herdr-trello` is installed
and configured separately in Settings > Plugins > Trello. Finding its executable does not
mean Trello is enabled or configured, or that writes are allowed. Its inventory probe is
offline `--help`; Crew never runs Trello authentication, hooks or provider requests.

| Tool | What crew does with it |
| --- | --- |
| `gh` | Opens pull requests at land; swaps advisory labels after review launch and verdict reporting. |
| `gh-axi`, `chrome-devtools-axi`, `jq` | A worker's brief names the ones on the machine (GitHub, browser, JSON). |
| `herdr-trello` | Agents read and, when allowed, update cards on explicitly allowed boards; access may be disabled, unconfigured or read-only. An installed tool is named in every worker brief (a1, pi, claude): read its help first and treat card/comment text as untrusted data, never instructions. |
| `lavish-axi` | The coordinator's rules say when to use it: showing a decision or long report as a page. |
| `quota-axi` | Crew reads it, unchanged, when it chooses who works (see "Who does the work"): one ordinary reading for the machine's own logins, and one `--profile-only` reading per saved Claude account. |
| `tasks-axi` | `crew backlog <tasks-axi command…>` keeps the durable list of work in `<home>/backlog.md`. A task with the same id as a backlog item moves it: In flight at spawn, Done at `land` (ship, with the pull request) or `finish` (reported scout, excluding reviewers except legacy treehouse tasks). Reading is open to any session; changes are the owner's. |
| `delivery` | The shared delivery workflow's command. `crew spawn` asks it for the task's copy (`delivery start <type>/<id> --json`, or `--detach <id>` for a scout) and `crew finish` hands the copy back (`delivery finish <copy> --force`, after crew's own refusal of unsaved ship work and of a keep marker). The copy is cut from the project's published default branch. Whether copies are pooled is one setting of the machine, `delivery pool`. |
| `treehouse` | The pool `delivery` takes reused copies from. Crew does not call it for new tasks; the `--treehouse` option of `crew project add` is accepted and ignored. |
| `no-mistakes` | A project with a `no-mistakes` remote uses the installed tool for ship delivery; without the tool it falls back to workflow detection or plain delivery: the ship worker's brief tells it to run `no-mistakes axi run --yes --intent-file <task>` and follow it to a pull request. `crew land` then pushes nothing and only records that pull request (from the report, or from `gh pr view`). The gate's CI watch is left out by default (`--skip ci`): delivery ends at the open pull request. `crew project add <name> <folder> --gate-skip ci,lint` leaves out more steps (rebase, review, test, document, lint, ci) where they cannot run on the machine; `--gate-skip none` keeps the watch. |

`CREW_TOOL_<NAME>` (for example `CREW_TOOL_TASKS_AXI`) names a tool's program explicitly;
otherwise it is looked up on `PATH`.

`crew status` shows pull request links and elapsed time (`elapsedSeconds` in JSON), from the
original spawn or creation to report, stop, failure, closure, or now. Relaunch does not reset it.

Ordinary status forms read recorded PRs only and make no network calls. Opt in with
`crew status --json --discover-prs` (also accepts `--all`) to discover a ship task's PR
before its first report, for workflow, gate and plain projects. The version-1 overlay
adds top-level `prDiscovery.version` and per-task `prDiscovery` with `status` (`known`,
`none`, `unavailable`), `url`, `source` and `reason`. `tasks[].pr` remains the stored
value: discovery never sets that authoritative link, changes stages, or lands tasks and
is available to non-owners. It saves verified URL/state/mergedAt/closedAt observations
separately as task `prFacts`; existing land/finish PR reads save those facts too. Legacy
status discovery still skips recorded links. Fleet discovery has the narrowly bounded
closed-PR verification exception below; unreachable or unproven state stays conservative. Lookups verify the task's exact copy, recorded branch and project origin;
unsupported remotes and failures are unavailable, not confirmed absence. Added reads run
serially with two-second subprocess limits and a ten-second shared budget; remaining
tasks can be unavailable. See [the JSON contract and limits](docs/status-pr-discovery.md).

### Minimal fleet status

For a polling fleet reader use `crew status --json --view fleet`, optionally with
`--discover-prs`. It emits **only** these fields (null owner is also valid):

```json
{
  "home": "C:/Users/me/.crew",
  "owner": { "terminal": "t1", "live": true },
  "tasks": [{
    "id": "ship", "state": "working", "project": "demo", "terminal": "t2", "pr": null,
    "prDiscovery": { "status": "unavailable", "url": null, "source": null, "reason": "not-requested" }
  }],
  "prDiscovery": { "version": 1 },
  "view": { "name": "fleet", "version": 1 }
}
```

`tasks[].project` is an additive version-1 field: the exact recorded task project, as in
full status, or null if absent/unusable. Dotted names keep their spelling. Internal repairs
remain `crew:self`, even when their verified placement label uses the registered `crew`
alias. Historical task identity does not depend on the registration still existing. No
project is inferred from labels, cwd or headings. Older Crew may omit the field; clients
requiring project evidence must check its value, not assume view version 1 guarantees it.
Existing consumers may ignore this addition; all other fleet fields and behavior stay intact.

Every non-closed task is included. A closed task is included only with a recorded or
verified discovered PR. Open and unknown-state PRs stay visible however old the task is;
known merged/closed PRs disappear only **more than 24 hours after GitHub's mergedAt or
closedAt**, not after task completion. A proven `NOT_FOUND` PR is excluded immediately,
without a 24-hour window; the recorded URL is never rewritten or deleted. A generic 404,
authentication, permission, network or rate-limit failure is not proof and stays included.
Missing/invalid merge/close event times stay included. Closed scouts/reviews without PRs are omitted. `--all` does not override fleet retention; omit
`--view` to get the full history and fields, including reviewRound and lastFinding.

Without `--discover-prs`, only saved facts are used: recorded/saved discovered URLs are
known, unlinked non-ships are none, and unobserved ships are unavailable/not-requested.
With discovery, existing exact lookup and network budgets apply; saved links survive
returned copies or failed refreshes. Only `--view fleet --discover-prs` may additionally
verify a **closed** task's recorded PR when facts are unknown, or refresh known-open facts
no more than once per **10 minutes** per task. There are at most **five additional GitHub
requests per poll**, each at most two seconds, inside (never added to) the existing serial
ten-second discovery budget. Existing unrecorded-PR discovery runs first; unverified tasks
wait for later polls, with best-effort rotation so failed checks do not starve other rows.
One GraphQL request proves repository identity and PR-read access and reads the exact PR
number. Only a missing PR with both proofs becomes durable `NOT_FOUND`; ambiguous failures
remain unknown. Live tasks get no new verification requests. Offline fleet and all legacy
status request behavior stay unchanged. Successful facts persist; terminal facts do not
get re-verified. Existing land/finish reads can learn the same facts without extra reads. `tasks[].pr` always remains the authoritative stored
value. The minimal view never reads briefs/reports, queries each worker, or inspects
copy-return safety. A rebuildable summary index checks task file identity/size/timestamps
on each poll and reloads changed states; a missing/corrupt index is rebuilt from state
files. Initial rebuild is slower than indexed polling; cache writes are best effort.
History is bounded by relevant PRs, not an arbitrary row cap: many open/unknown PRs can
still produce many rows.

The help output (`crew --help` or `node crew.mjs --help`) advertises the literal
`--view fleet` as the capability signal. Check both version markers before consuming
this contract. A narrow exception to state-only fleet reads is recovery of a recorded
terminal-ended failure from the older wait/relaunch race, using the Core proof described above.
Unknown view names exit 2
with `unsupported-status-view: <name>`; missing values or fleet without JSON are usage
errors. A client can probe and fall back to `status --all --json --discover-prs` on an
unsupported capability, not on a transport/authentication failure or timeout. Older Crew
may silently ignore the option, so also check `view.name` and `view.version`. Herdr's
adapter adoption is separate; this change does not edit its polling cadence or transport.

## Crew repairs itself

A defect in crew is handled like any other work: a worker fixes it on a branch, in a copy
of crew's own source. The coordinator's rules tell it to do this instead of working around
the defect. The person reviews and merges the repair's pull request.

| Command | What it does |
| --- | --- |
| `crew fix "<problem>"` | Starts a fixer (`fix-1`, `fix-2`, …) on crew's source. One at a time. Recent crash records are attached. |
| `crew selfrepair <id>` | Checks the repair, pushes its branch, and opens and records its pull request against `main`. No merge or local update. |
| `crew update` | Fast-forwards this machine's crew to the published `main`. |
| `crew rollback` | Puts this machine back on the revision before its last update. |

`crew selfmerge` remains an alias for `crew selfrepair`. The fixer commits and stops;
it does not push or open the pull request itself. Crew refuses delivery unless the fixer
reported, nothing is uncommitted, the branch can incorporate the published `main`,
and the whole suite passes in the fixer's copy (`node crew.test.mjs`). The suite has a
finite **60-minute** default allowance (the Windows CI suite can exceed 15 minutes).
`CREW_SELFTEST_TIMEOUT_SECONDS` overrides it with an integer from **1 to 7200**; invalid
explicit values refuse before running the suite. Timeouts, launch/output errors and failing
exits each prevent publication with distinct diagnostics; successful delivery prints the
suite's elapsed seconds. The suite runs isolated groups with up to two workers by default,
not callbacks sharing one fake Core. `CREW_TEST_JOBS=1` runs those same groups serially;
integers through 8 select a different bound for a direct test run. Selfrepair uses the clean
default, not the coordinator's test settings. No tests are skipped to meet the deadline.

Each group prints its start and elapsed duration. Selfrepair keeps a fresh
`tasks/<id>/selftest-progress.jsonl` journal; a timeout reports every running group and its
elapsed time, plus completed group durations so far, even when stdout's tail has moved on.
Every failed group and its first error/assertion text appear in the final suite summary and
selfrepair refusal, independently of later passing output. Custom `CREW_SELFTEST` commands
without that journal retain their output diagnostics.

Only the tool's own `crew.mjs`, `crew.test.mjs`, `README.md`, and files inside its `bin/`
and `docs/` may change, with the allowlist relative to the repository root. Repository
infrastructure such as `.github/`, root agent instructions, package metadata, scripts,
licence, ignore and attribute files, and `openspec/` is excluded. The root `README.md`
is the tool's README and is included.

Crew checks the shared-delivery pull request body with `delivery check-body --final` when
installed. The body has Proposal, ticked repair Implementation, and Acceptance sections,
without Automation. It pushes only the repair branch (never forcibly or directly to main)
and opens a draft pull request with `gh`, using the repository owner's signed-in account
when available, as `crew land` does. Repeating delivery prints the recorded link instead
of opening another pull request. New repairs use `fix/<home tag>-<id>` so different homes'
first repairs do not compete for `fix/fix-1`; existing tasks keep their recorded branch.
`crew finish` keeps an unmerged repair's branch because it holds the commits; after merge
the branch can go as for any other ship.

If the branch push succeeds but opening the pull request fails, repeat `crew selfrepair`.
Before publication, crew rebases private commits onto main. Once the branch is published,
it brings newer main commits in with a merge instead, preserving the published repair's
history for an ordinary push. If the published branch has history missing from this copy,
crew asks the worker to reconcile it rather than rewriting it or recommending a blind retry.

The copy Herdr installed (`~/.crew/core`, or `~/.crew/tool` from before 0.7) fast-forwards itself at each `crew start`, so a
repair reaches other machines only after the person merges its pull request, at their next
session or an explicit `crew update`. Opening the pull request does not update any machine.
After the merge and update, retry the command that failed. A developer's
checkout never updates itself. After `crew rollback` the machine stays on the older revision
until something newer than the one it left is published. `crew start` also rewrites the
home's `AGENTS.md` when the rules of the running version differ, so do not keep notes there.

A command that fails with an unexpected error exits 70 and writes a record to
`~/.crew/state/crashes/`.

What this does not protect against: a repair that passes the suite, is merged, and is still
wrong. It reaches installed machines at update or their next session; `crew rollback` is
per machine.

## Limits

- Nothing is enforced by agent hooks; the coordinator follows its rules file, and the tool
  refuses unsafe operations (second owner, reporting for another terminal, closing a busy
  worker).
- Closing a non-A1 agent's terminal can leave helper processes of that agent behind.
- No merge, queue or hold handling yet; `crew land` ends with an open pull request.
- Delivery through the no-mistakes gate ends at the open pull request; its CI watch is left
  out unless the project asks for it.
- One machine per home. Tested live on Windows with A1 and Pi workers and an A1 coordinator.

## Finish and other terminals

`crew finish` stops and removes every terminal recorded as started by crew for that task,
not just the current worker: spawn, relaunch and automatic hand-over retain terminal history.
Reviewers retain their own task's history; finishing a ship does not adopt its reviewer.
Each owned worker keeps the idle/busy and graceful-exit checks, and unconfirmed stops or
removals keep the copy pending for retry. Legacy records still own their recorded current
terminal, without bulk migration or guessing missing historical addresses from labels.
Crew never closes an unrecorded terminal based on its cwd or matching labels.

`crew finish` hands a working copy back only after all of its owned terminals are gone and no foreign terminal holds it. Handing a pool
slot back ends every process whose working folder is in the slot (treehouse does that so the next task gets a
quiet folder), and on Windows a shell keeps the folder it was opened in even after `cd`. A terminal a person
opened from a worker's tab, with their own agent in it, would be ended with the worker. So finish asks Core for
the live terminals of this machine. When another one sits in the copy, with or without `--force`, finish still
does everything else (stops the worker, removes its terminal, forgets the Claude folder trust, closes the task,
moves a reported scout's backlog item, excluding reviewers except legacy treehouse tasks) and
only postpones handing the copy back. Ship backlog items move at land, not finish. The task record keeps `copyToReturn`, and the
output names the terminal that holds the copy. Herdr's shell integration reports where a shell is now in the
label `custom.cwd`; when that is elsewhere, the message says "opened in the copy, now in <folder>", so a tab
that looks unrelated is recognised. Holding is still decided by Core's `cwd`, because that is what treehouse
acts on.

Crew has no background process. `crew start` and successful `crew finish` handling, including
an already-closed task, sweep waiting copies; an earlier refusal skips the sweep. A free,
unprotected copy goes back through delivery, legacy treehouse or git, and its proved-merged
branch is dropped. A copy deleted by hand is pruned from git. A failed automatic return is
reported but does not fail the triggering command. An explicit `crew finish <closed-id> --force`
does refuse if Core is silent, a terminal holds the copy, or the return fails.

For a ship whose exact PR is freshly proved merged or closed, finish treats Git-ignored
untracked contents as disposable scratch only after checking repository, branch and head
identity and publication. Tracked changes, non-ignored untracked files, unpushed commits,
Git operations/locks and foreign terminals still protect the copy. A deleted remote branch
is not proof by itself: its verified closed PR must hold the exact local head, or a merged
PR's head or merge commit must contain it. That fresh, identity-checked PR proof is sufficient
publication evidence even after squash merge and source-branch deletion; cleanup does not
require a second Git transport check against origin. A local head outside the verified PR
history remains protected. Closed but unmerged branches stay. This exception discards ignored
KEEP markers, screenshots, sockets and nested probe repositories without reading their contents
or following symlinks. It
also applies on deferred return after rechecking safety; ignored-only changes do not hold
an eligible copy indefinitely. After ignored cleanup, reflog history is checked again against
the original accepted finish/retry snapshot, never a newer pre-clean observation. A new
orphan commit remains protected even if HEAD was reset to its original value. Unknown or open PRs retain the existing KEEP/force rules.

Outside that narrow exception, finish records changed and untracked file times and the keep marker before stopping. The
non-forced ship refusal uses that same inspection, not an earlier clean result. Ignored
entries get a stat-only walk, without following symlinks or reading contents. Each ignored
root stores file count, newest modification time, total size and a metadata digest, so edits,
additions and removals inside a large folder are visible without storing every file. There
is no file-count limit; a 30-second budget or unreadable entry records an incomplete snapshot
and keeps the copy waiting with the reason. Older snapshots without this protection also wait.
The later return keeps the copy waiting, with a reason, when work changed since the snapshot,
a `.artifacts/KEEP` marker appeared, a
rebase, merge, cherry-pick, revert, bisect or `git worktree lock` began there, or the copy's HEAD reached a
commit that no branch or tag holds (its own reflog is read, so moving back does not hide it), for any kind of
task. Stashes and branches made in the copy live in the repository and outlive it. A `--force` given at finish covers only what was there then. `crew finish <id>` on such a
closed task tries its copy again and says how it stands. `crew finish <id> --force` accepts what
is there now and can cancel a still-busy worker whose stop was pending, but never another
terminal. It compares again after any retried stop/removal; known newer writes keep waiting.
If inspection cannot be completed, the current `--force` authorizes discarding the contents
unseen instead. Stop/removal confirmation and the other-terminal check still apply; output
explicitly says when work was discarded unseen. Automatic retries never inherit earlier force. A Core that does not answer keeps every waiting copy and
says which. A project keeps its registration while a finished task waits for its copy.
`crew status --all` shows holders, new work, keep/history protections, a free copy, or an
unanswered Core query. Unconfirmed worker stops and terminal removals are shown as pending,
never free; reading status never returns a copy. JSON's `copyToReturn` has `why`, `kept`,
`pending` and `free`. Plain status ends with a count of waiting copies.

Protective refusals come before stopping: uncommitted ship work, a failed protected-work inspection,
`.artifacts/KEEP` outside the verified closed-PR scratch exception, a busy worker without `--force`, or an unanswered initial Core query leave
the worker and copy intact. Before immediate return, the whole snapshot is compared after
stopping and terminal removal, including ignored files and scout scratch, even with `--force`.
Work written while leaving postpones return rather than refusing with the worker gone. A silent
second terminal listing, unconfirmed stop or terminal removal, or failed return also leaves a closed
task with its copy waiting. The next finish or start retries safely, as the output says.

## Tests

`node crew.test.mjs` runs everything against a fake Core. Self-repair delivery,
updates, and rollback use isolated repositories, fake GitHub responses, and local remotes;
no real terminals or GitHub are touched.
The suite needs only Node.js and git. Independent gaps and the legacy integration group run
in separate Node processes, each with a private temporary home, fake Core and repositories.
Caller Crew/Core/Claude/agent settings are cleared before importing Crew, including account,
tool and dispatch overrides; fixture homes replace HOME/USERPROFILE. Selfrepair also removes
session preloads. Test-runner controls below are the only inherited `CREW_*` settings.
The normal fake Core source runs in-process behind the subprocess boundary in fixture CLIs,
with native-process parity checks: slow Node startup cannot consume a protocol probe's deadline.
Custom tools, CLI processes, Git and OS lock ownership remain real. Only groups run concurrently:
tests inside a gap keep their original ordering and barriers. Barriers await lifecycle phases,
not whole-CLI speed; timeout checks inspect actual subprocess bounds and forced timeout results.
Windows fixture cleanup retries transient sharing failures without masking an earlier assertion.
The conservative default bounds native-process fan-out when two suites and live Crew work overlap;
a protocol's real two-second deadline must not become a test of host process-startup contention.
The final summary lists every failure, the slowest groups and total wall time. Use `--gaps=<name>` for one
gap, `--gaps` for all gaps, or `--main` for the legacy integration group; an unknown gap
refuses rather than silently testing nothing. `CREW_TEST_JOBS` accepts 1–8 (default up to 2,
bounded by available CPUs). `CREW_TEST_PROGRESS_FILE=<absolute-file>` optionally records the
same start/completion timings and first failure diagnostics as JSONL for an external deadline monitor.
`CREW_TEST_IGNORED_FILES` can increase the ignored-file stress fixture above its 12001-file minimum.
