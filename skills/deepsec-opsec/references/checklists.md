# Checklists

Short, tickable lists for each gate. The `scan_gate` and `finding_packet` MCP
tools (see [mcp-tools.md](mcp-tools.md)) apply the same rules deterministically.

## 1. Before anything runs (Rules 1-2)

- [ ] The user controls this code or has written authorization; scope is written down.
- [ ] Production systems are out of scope unless the user said otherwise, in writing.
- [ ] Repo root and `target` confirmed; monorepo packages named.
- [ ] Threat sketch: entry points, auth and trust boundaries, privileged operations, sensitive data, build and release surfaces. Each claim points at a file or is marked an assumption.
- [ ] Agent instruction files read as live agent config, in scope for the threat sketch and the precedence-conflict check: `CLAUDE.md`, `.claude/CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md` and `.claude/AGENTS.md`, at the root and in subdirectories, plus `.cursor/rules` and `GEMINI.md`. Read all of them, whichever one a given agent loads.
  - Precedence (Claude Code 2.1.277+, default setting): a `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` in the working directory or above means Claude Code reads those and not `AGENTS.md`; with none of them, it reads every `AGENTS.md` and `.claude/AGENTS.md` there. The **Project instructions** setting changes this (`claude-md-and-agents-md` reads both). Note which file actually governs the agent in the threat sketch. Source: https://code.claude.com/docs/en/memory#agents-md
- [ ] Model route chosen and confirmed (`which claude codex` for `--model-auth local`).
- [ ] Canary line emitted.

## 2. Before the paid step (scan gate)

- [ ] `init --through coverage` (never bare `init`), then free `scan`.
- [ ] Candidate count and scope shown to the user in the verbatim status block.
- [ ] `INFO.md` is 50-100 lines and has "Known false-positives".
- [ ] Mode picked: `process --diff` for a change, scoped `--filter`/`--files` for a subsystem, whole repo only on request.
- [ ] User approved a dollar cap. The command carries it: `setup --through process --max-cost-usd <n>`, or `process --limit <n>` (never put `--max-cost-usd` on `process`: 2.3.16 rejects it).
- [ ] Optional calibration: `process --limit 50` first.

## 3. Each finding (Rules 3 and 5)

- [ ] Read the cited code yourself; confirm the data flow.
- [ ] Disprove pass: existing mitigation, missing precondition, a test that would fail.
- [ ] Severity is one of deepsec's strings, verbatim.
- [ ] Evidence is defensive only: no payloads, bypass recipes, credential theft, persistence or exfiltration steps.
- [ ] Unverified in scope: tagged `needs-authorized-validation`, still reported.
- [ ] Medium confidence carries its basis for doubt; low confidence goes to the speculative appendix.
- [ ] Supply-chain or governance lens added where it applies.

## 4. Supply chain (when a finding touches dependencies, CI or release)

- [ ] Lockfile committed; install scripts reviewed. (Vercel builds now block known-malicious npm versions before and during install, Nov 2, 2026, but local and other CI installs are not covered.)
- [ ] CI deploys with short-lived OIDC tokens, not long-lived personal tokens (Vercel CLI OIDC token exchange, Dec 4, 2026).
- [ ] No Vercel or provider tokens in public sources (Vercel revokes exposed Vercel tokens it finds, Nov 4, 2026; don't rely on that).
- [ ] Actions pinned by SHA; token permissions minimal (OpenSSF Scorecard).
- [ ] Fix needs a release-gate change, or only a code change?

## 5. Closeout

- [ ] `revalidate --min-severity HIGH --limit <n>` run on what will be reported.
- [ ] `report` and `export --format md-dir` written.
- [ ] Run closeout template filled: scope, candidates, confirmed, false positives, fixes, revalidation, residual risk, follow-up gates.
- [ ] Spend reported against the approved cap.
