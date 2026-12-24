## 1. Remove the review-label hook

- [x] 1.1 Replace the label-writing review hook with recorded review state: verdict, reviewed head, staleness and the native approval.
- [x] 1.2 Remove label call sites that existed only for activity and abandonment labels, the saved label snapshot and its cleanup.
- [x] 1.3 Remove label-only tests and the label fake from the review fixture; keep verdict, approval, land and tell assertions.
- [x] 1.4 Update README, event-loop design notes and coordinator guidance.
- [x] 1.5 Record the removal in this OpenSpec change.
