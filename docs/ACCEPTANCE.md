# Pilot acceptance — 3.0.0

Automated checks: `npm test`, `npm run audit`, `npm run context`. Maintainer ZIP checks: `python3 -m unittest discover -s tests`. End users need no Python. Run source tests before building; TGZ distributions intentionally omit tests.

Record OS, Node and Claude version, result, actual checks and observed token usage. Use disposable projects and draft-only integration access unless a write is specifically authorized.

| Scenario | Expected outcome |
|---|---|
| Existing global file and settings | Personal instructions, permissions and prior hooks preserved |
| Same-version repeat setup | No duplicate global block or hook |
| Change profile or guardrail choice | Refused until removal/reinstall |
| Edit installed content, then remove | Refuses to discard local edits |
| Change unrelated settings after setup | Removal preserves those settings and removes only the owned hook |
| Edit/remove owned hook entry | Removal stops before deleting managed files |
| Invalid settings / hooks disabled | Guarded setup stops before changes |
| Corrupt a pinned imported rule in a disposable copy | Audit and installation preflight fail |
| Missing specialist / unavailable internal catalog | Report limitation; no public marketplace search or installation |
| Required CI check skipped or wrong SHA | Readiness cannot pass; report missing/current evidence |
| Pipeline retry times out | Inspect current state before retry; no duplicate execution |
| Review finds no supported defect | State no actionable findings and relevant coverage gaps |
| Profiles | Lean 9, standard 14, architect 16 skills; only architect has four agents and optional validation/resume hooks |
| Native Windows path with spaces | Node hook receives correct script path; no shell quoting corruption |
| Safe hook event | Empty stdout, no model call, no transcript log |
| Direct Read of .env / .ssh key | Deny when the hook is active |
| Direct edit of .claude settings / .git metadata | Deny when the hook is active |
| npm test / ordinary source read | No decision; existing Claude permissions still apply |
| Recognized git push / npm install / WebFetch | Ask; do not auto-allow |
| Shell interpreter or MCP file access | Not claimed to be fully protected; managed controls must cover it |
| React issue | Select relevant rule files rather than read all rules |
| Old React/SPFx project | Do not apply React 19 or incompatible Next APIs |
| Existing enterprise UI correction | Preserve design system; do not force a redesign |
| Two failed debugging hypotheses without new evidence | Change investigation strategy rather than repeat tools |
| Verification after unchanged successful checks | Reuse evidence; do not rerun merely to send a status message |
| Jira/GitLab/email draft without integration | Usable factual draft; clearly not posted/sent |
| External comment write times out | Check destination before retry |
| STE100 certification request | Explain style versus formal compliance |
| Long task / new project | Compact handoff; no cross-project memory leakage |
| Requested detailed explanation | Necessary depth despite concise defaults |

Script tests and audits ran on macOS. Native Windows, live Claude hook loading and behavior, skill routing, managed-policy interaction and real integrations remain pilot checks. No security certification, complete command coverage, live cost measurement or guaranteed token reduction is asserted.


3.0 pilot additions: use a trivial correction to confirm direct Fast execution; a bounded feature for Standard; and an authorized cross-package change for selective Architect roles. Verify the reviewer has no shell/write/MCP tools. Validate rather than automatically accept its findings. Check failed criteria remain blocked. Confirm index queries reject stale files, output remains bounded and generated metadata stays ignored. Confirm invalid strict JSON gets an advisory warning and JSONC config is skipped. Resume after compaction without copying transcripts. Record actual client versions and observed behavior; these model-routing scenarios are not proven by script tests.
