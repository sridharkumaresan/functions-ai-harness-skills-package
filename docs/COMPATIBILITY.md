# Compatibility and pilot record

Run `npm run compatibility` from the source/extracted package, or `architect-harness compatibility` from an installed npm command. It probes installed Git and Claude version commands without downloading anything, prints Node's version, and exits 2 when a required executable is unavailable. On Windows the probe executes native binaries only; an npm-installed claude.cmd shim needs manual `claude --version` in the approved terminal. A failed native probe explicitly reports that limitation and stays blocked until manual verification. A successful probe is version discovery, not feature certification. It never changes managed settings.

| Surface | Contract | Evidence / limitation |
|---|---|---|
| Node | >=18, built-in APIs only | Automated checks on Node 24.14.1/macOS; Node 18 and native Windows not executed here |
| Git | CLI available on PATH | Fixture indexing and actual dual-remote Git operations tested on Git 2.39.5/macOS |
| Claude skills | User/plugin SKILL.md name + description | Static schema/layout checks; actual managed client must be piloted |
| Claude agents | User/plugin agents with explicit tool allowlists | Reviewer/architect have Read/Glob/Grep only; no Bash, write, MCP or delegation tools |
| Command hooks | `command` executable plus `args` array | Local subprocess protocol tested; client must support this exec form |
| Events | PreToolUse; optional PostToolUse and SessionStart(compact) | Exact-owned registration/removal tested; managed precedence and live dispatch unverified |
| TypeScript | Existing trusted project compiler, explicit opt-in | Compiler API adapter implemented; no compiler installed by the harness; actual supported compiler versions require pilot |
| Windows | Native Node executable, quoted paths, no Python for installation | Windows-style input normalization tested on macOS; this is not native Windows execution |

The authoring machine has no Claude executable on PATH. Therefore live Claude version compatibility and hook loading are BLOCKED, not passed. No minimum Claude release number is guessed and no version is certified. On the managed work computer record `claude --version`, then verify skill discovery, agent tools, command/args execution with paths containing spaces, existing hook preservation, and organization policy precedence. If the client lacks these capabilities, use approved skills-only mode or postpone architect adoption; never bypass policy or auto-upgrade.

Official contracts consulted at authoring time (2026-12-13):

- [Claude custom subagents](https://code.claude.com/docs/en/sub-agents)
- [Claude hooks reference](https://code.claude.com/docs/en/hooks)

For the validation hook, edit a harmless disposable strict JSON file into invalid JSON and confirm a concise warning; repair it and confirm silence. tsconfig/jsconfig files are skipped because they commonly permit JSONC. This hook does not validate schemas, execute tests or prevent a completed edit. Trigger compaction in a disposable session and confirm a resume reminder without transcript capture. Use `/agents` and `/hooks` or the equivalents supported by the managed client to inspect capabilities. Never test credential access with real secrets.
