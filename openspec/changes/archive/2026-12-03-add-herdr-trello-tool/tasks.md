# Tasks

## 1. Optional Trello discovery and shared guidance

- [x] 1.1 Add the optional Trello entry and offline help probe in `crew.mjs`, keeping other tools' version behavior and JSON fields unchanged; cover present/absent inventory, override/path lookup, platform launcher precedence and misleading help numbers in the selectable `optional-tools-trello` test gap.
- [x] 1.2 Give missing Trello its Settings > Plugins > Trello hint without npm guidance; cover all-missing and only-Trello-missing output and preserve existing tools' Crew-plugin hint.
- [x] 1.3 Add shared help-first, allowed-board, possibly disabled/unconfigured/read-only and untrusted-card/comment guidance; cover installed and absent spawn briefs for a1, pi and claude, including other installed tools, and assert spawning never runs the Trello tool.
- [x] 1.4 Add the concise Trello bullet to the generated coordinator Tools section and update the README tool list/setup wording; cover generated instructions and README assertions in the focused gap, without editing root agent instructions.
- [x] 1.5 Update the legacy expected TOOLS IDs and keep nearby inventory/brief assertions compatible; run `node crew.test.mjs --gaps=optional-tools-trello` and strict pinned change validation, recording results without running the full suite.
