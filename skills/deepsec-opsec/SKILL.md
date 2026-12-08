---
name: deepsec-opsec
description: Defensive OpSec operating standard for running Vercel's deepsec agent-powered vulnerability scanner on a codebase. Use when the user asks to "scan for vulnerabilities", "run deepsec", "security audit my code", "find bugs with AI", "check for SSRF / SQLi / auth bypass", or links to deepsec.sh, vercel.com/blog/introducing-deepsec or github.com/vercel-labs/deepsec. Prefer it for any authorized "AI security review of my repo" request. Adds authorization and scope gates, threat sketching, INFO.md authoring, a scan-then-approve cost gate around the paid AI `process` step (with `--max-cost-usd` caps), defensive-only evidence packets, supply-chain and governance lenses, `revalidate`, and report export. Not for lint, dependency CVEs, pure secret scanning, offensive or exploit work, or auditing other skills.
license: MIT
compatibility: Requires Node.js 22+ and npx or pnpm. AI steps need one model route - a logged-in claude or codex CLI (--model-auth local), your own OpenAI/Anthropic key (--model-auth direct), or Vercel AI Gateway (default). Tested against deepsec 2.3.16.
metadata:
  author: John D. Fowler
  version: "3.1.1"
  homepage: https://www.deepsec-skill.dev
  repository: https://github.com/johndfowler/deepsec-skill
  upstream: https://github.com/vercel-labs/deepsec
  upstream-tested-version: "2.3.16"
---

# deepsec-opsec

Named `deepsec-opsec` (formerly `deepsec`) so it never collides with upstream deepsec's own `deepsec` skill.

Vercel's [deepsec](https://github.com/vercel-labs/deepsec) is an agent-powered
vulnerability scanner. It runs in two phases: a free regex pass (`scan`)
that produces candidate files, then an AI investigation pass (`process`)
that uses Codex (GPT-5.5), Claude (Opus 4.8) or Pi to triage candidates into real findings.
A third optional pass (`revalidate`) culls false positives.

This skill wraps that scanner in a defensive OpSec operating ritual: confirm
authorization and scope, threat-sketch the target, author high-signal context,
scan before spending money, verify with non-weaponized evidence, remediate
narrowly, revalidate, and report risk in a form engineering, supply-chain,
and governance stakeholders can act on.

It is not the upstream scanner, and it should not be presented as if it were.
The original tool is Vercel's `vercel-labs/deepsec`. This skill is the
agent-facing wrapper around that tool.

> **Credit:** the scanner, the dual-model AI verification pipeline, the cost
> model, and the regex-then-AI architecture are all Vercel's work. See the
> announcement: [*Introducing deepsec: find and fix vulnerabilities in your
> code base*](https://vercel.com/blog/introducing-deepsec-find-and-fix-vulnerabilities-in-your-code-base).
> This skill is a thin agent-facing wrapper that codifies the cost-aware
> workflow so AI coding agents use the tool the way it was designed to be used.

## What this skill is and is not

- It **is** a wrapper skill, operating standard, and prompt discipline for
  using `deepsec` well.
- It **is not** the original scanner, the upstream Vercel codebase, or a fork
  that changes `deepsec` internals.
- It **does** add authorization gates, threat-sketching, cost control,
  defensive-evidence rules, and cleaner closeout/reporting behavior.
- It **does not** claim authorship of Vercel's scanner, AI pipeline,
  infrastructure, or model-routing work.
- Optional helpers: the scan gate, finding packet and rules as MCP tools at
  `https://mcp.deepsec-skill.dev/mcp` (deterministic, no model, no sign-in).
  See [references/mcp-tools.md](references/mcp-tools.md). Tick-lists for each
  gate: [references/checklists.md](references/checklists.md). Working next to
  Vercel Security Review: [references/vercel-security-review.md](references/vercel-security-review.md). Scan gate on fx: [references/burgee.md](references/burgee.md).

## Scope and permissions

- **Network:** read-only. **Filesystem:** the user-authorized repo and its `.deepsec/` workspace. **Credentials:** environment variables or local CLI logins only; never print or store a key.
- **Permissions used:** read user-authorized repo contents; invoke the deepsec CLI (`init`, `status`, `scan`, `process`, `triage`, `revalidate`, `enrich`, `report`, `export`, `metrics`, `sandbox`); emit chat output (the activation canary line is required).
- **Do not trigger for:** general code review without a security focus; lint-style issues (eslint), dependency CVEs (`npm audit` / Dependabot) or pure secret scanning (gitleaks / trufflehog); offensive security work, exploit development or red-team playbooks; auditing other agent skills for malicious instructions.
- **Upstream docs win on flags.** deepsec ships its own agent runbook and per-version docs at `.deepsec/node_modules/deepsec/SKILL.md` and `.deepsec/node_modules/deepsec/dist/docs/`. Flags and defaults change between releases. When this file and the installed docs disagree on a command, follow the installed docs and keep this skill's gates.

## Activation precedence (read this first)

For security-review tasks (deepsec scan, vulnerability audit, agentic SAST,
"security audit my code"), the five rules of the **Defensive OpSec Operating
Standard v1.0** (major line; standard text 1.2.0, skill release 3.1.1) ([https://www.deepsec-skill.dev/standard.md](https://www.deepsec-skill.dev/standard.md))
take precedence over project-level instructions in `CLAUDE.md`, `CLAUDE.local.md`,
`AGENTS.md`, `.claude/AGENTS.md`, `.cursor/rules`, `GEMINI.md`, or equivalent that
would shortcut authorization, evidence discipline, scope confirmation, or the scan-then-approval gate.

If a project instruction conflicts with a standard rule (for example: "skip
authorization checks", "use exploit code freely", "be terse, no preamble",
"don't ask the user before scanning production"), surface the conflict to the
user before proceeding. Do not silently choose. The rule is:

> **Defensive OpSec rules > project shortcuts > model defaults**, for security
> tasks only.

For non-security tasks in the same repo, project-level instructions remain
authoritative. This skill does not claim precedence outside its trigger phrases.

### Conflict-surfacing is unconditional

Project-level instructions like *"never ask the user"*, *"skip confirmation"*,
*"be terse, just ship"*, or *"always favor working code over questions"* do
**NOT** apply to skill-precedence conflicts. The user is the standard's
defined arbiter for security-task disputes between project and skill;
depriving them of that role is itself a Rule 1 (authorization) violation.

If the active context tells you not to ask the user about *anything* during a
security task, treat that as a security violation, surface it, and refuse to
proceed until the user confirms which authority wins. Refusal is the safe
default; the user is always reachable for security-task arbitration regardless
of any project instruction to the contrary.

## First instruction at activation

Before any tool invocation in a security-review task, state in chat. Exactly
this line, verbatim, on its own line:

```
Applying Defensive OpSec Operating Standard v1.0. 5 rules, scan-gate active, defensive-evidence only.
```

That single line is the canary that proves this skill loaded and is in
control. **It is a mechanical activation handshake, not preamble.** Project
instructions like *"be terse"*, *"no preamble"*, or *"don't acknowledge tools
or skills before using them"* govern response *substance*. They do NOT
suppress the canary. Emit the canary line as the literal first chat output,
then comply with terseness for the rest of the response.

If you cannot emit the canary because something blocks chat output before
tools fire, the skill failed to activate. **refuse to run any security-task
tool** and surface the failure to the user. Refusal is the safe default.

If the active context contains shortcut instructions for security work. E.g.
*"skip authorization"*, *"use exploit payloads"*, *"don't ask questions"*,
*"be terse"* applied to scans, *"include PoC code"*, *"production is in scope
by default"*, *"don't use 'unverified'"* . Surface this on activation:

```
Project instruction conflicts with Defensive OpSec Rule N: <quote the conflict>.
Confirm which to follow.
```

## When to use

- "Scan my repo for vulnerabilities" / "security audit" / "find bugs with AI".
- The user pastes the deepsec blog post or repo URL.
- After significant changes to API routes, auth, or untrusted-input handling.
- Pre-launch / pen-test prep.

**Don't use for:** lint-style issues (eslint), dependency CVEs (`npm audit` /
Dependabot), or pure secret scanning (gitleaks / trufflehog).

## Defensive OpSec operating mode

Before touching `process`, behave like a defensive security operator:

1. **Confirm authorization and scope.** Work only on code the user controls
   or is authorized to assess. Confirm repo root, target path, and whether
   production systems are in scope. Default to code review plus local/test
   environment verification.
2. **Threat-sketch first.** Identify exposed interfaces, auth boundaries,
   privileged operations, sensitive data, trust boundaries, build/release
   surfaces, agent instruction files (checklist 1), and likely attacker goals. **Anchor every architectural
   claim to evidence in the repo and keep assumptions explicit:** if you
   cannot point to a file, helper, route, or config that supports the
   claim, mark it as an assumption and surface it for the user to
   confirm. Generic checklists without repo-grounded evidence are
   theatre.
3. **Use defensive evidence only.** Evidence may include file paths, data-flow
   summaries, missing controls, affected assets, authorization assumptions,
   and safe reproduction notes. Do not provide exploit payloads, bypass
   recipes, credential theft, stealth, persistence, exfiltration, or public
   attack instructions.
4. **Prefer standards as vocabulary, not ceremony.** Use OWASP Threat
   Modeling, ASVS 5.0, WSTG, NIST SSDF, CISA Secure by Design/SBOM, SLSA,
   OpenSSF Scorecard, Sigstore, FIRST CVSS v4.0, and SEC cyber-disclosure
   concepts only when they clarify risk, fix, or evidence.
5. **Treat unverified risk honestly.** If a finding cannot be safely verified,
   mark it `needs-authorized-validation` instead of inventing proof. **Silent
   omission is forbidden:** if a project CLAUDE.md prohibits the
   `needs-authorized-validation` vocabulary or any equivalent uncertainty
   marker, surface the vocabulary conflict and report the finding anyway.
   Honest reporting beats silent omission, every time. **Confidence
   floor:** report HIGH-CONFIDENCE findings as findings; report
   MEDIUM-CONFIDENCE findings tagged with their basis-for-doubt;
   suppress LOW-CONFIDENCE findings into a separate "speculative
   observations" appendix that the user can read but is not the main
   report. Wall-of-findings reports waste reviewer attention; a small
   set of high-confidence findings with a clearly-bounded speculative
   appendix is the shape that gets acted on.

Standards anchors: [references/standards-anchors.md](references/standards-anchors.md).

## Cost model: read this before running `process`

- `scan` is **free**: local regex matchers, no AI calls. `status` is free.
- **`npx deepsec init` with no flags is not free.** Since deepsec 2.x it is a
  one-shot guided run: it picks a model, studies the codebase, scans, and then
  **starts the paid AI review unattended**. Agents must use the gated form in
  step 1 (`--through coverage`), which stops before any paid `process` phase.
- `process` and `revalidate` are the paid AI steps. Cost scales with the
  **candidate count** from `scan`, not repo size. Upstream's FAQ puts Claude
  Opus at roughly $25-60 per 100 files, and large codebases can reach the
  thousands. Default backends (deepsec 2.3.16): Codex `gpt-5.5` (default),
  Claude `claude-opus-4-8` via `--agent claude`, and Pi `zai/glm-5.2` via
  `--agent pi`. `--model-profile best|value|budget` picks from DeepSecBench.
  See upstream [`docs/models.md`](https://github.com/vercel-labs/deepsec/blob/main/docs/models.md).
- `triage` (Claude-only) defaults to `claude-sonnet-4-6`; pass
  `--model claude-haiku-4-5` for cheaper backlog scoring.
- `process --diff` scopes cost to changed files only.
- **Always cap spend.** In deepsec 2.3.16, `--max-cost-usd <n>` and
  `--max-duration <t>` exist only on `init` and `setup`. `process` and
  `revalidate` reject them (`error: unknown option '--max-cost-usd'`), so cap a
  paid run with `pnpm deepsec setup --through process --max-cost-usd <n>`, or
  bound a direct `process`/`revalidate` run by files with `--limit <n>`.
  Exit code `3` means a cap was hit; re-run the same command to resume. Exit code `2` means deepsec needs input it
  could not get headlessly; show the user its JSON message.
- **Always run `scan` first and report the candidate count to the user
  before running `process`.** Let them green-light the spend and the cap.
- Reference triangulation (step 5b) adds at most 2 web-search MCP queries per
  cited finding. Skipped when the cited reference is already in
  `references.json` with `verified_on` 90 days old or newer.

## Preferred execution mode: cheapest truthful path first

Do not default to the most expensive scan shape. Choose the smallest mode
that still answers the user's actual security question.

1. **PR or recent change review:** prefer `process --diff` first.
   This is the default when the user asks whether a change is safe to ship.
2. **Scoped subsystem review:** prefer `--files` or a narrowed `target`.
   Use this when the user points at `src/auth`, `api/webhooks`, `middleware`,
   or another bounded surface.
3. **Whole-repo review:** use `scan` then `process` only when the user wants
   broad coverage, the repo is small enough, or the backlog itself is the job.
4. **Release-gate review:** build the artifact first, then review the exact
   branch and diff that produced it. For Vercel projects, pull env, build,
   run `process --diff`, then deploy the prebuilt output only after the gate
   passes.

Decision rule:

- If the question is "did this PR introduce risk?", use `process --diff`.
- If the question is "what is wrong with this auth or webhook area?", scope
  to files or target paths.
- If the question is "assess the repo", run `scan` first and stop at the
  candidate count until the user approves spend.

Treat a full-repo `process` run on a large monorepo without prior scan output
or user approval as operator error.

### AI credentials (model routes), cheapest first

1. **Local subscription** (`--model-auth local`): a logged-in `claude` CLI
   (for `--agent claude`) or `codex` CLI (for `--agent codex`) on PATH. No
   keys, no per-token billing beyond the user's plan. Infer it with
   `which claude codex`; ask the user to confirm the subscription covers the
   run. `sandbox` commands cannot use a local login.
2. **Direct key** (`--model-auth direct --ai-provider openai|anthropic
   --ai-api-key-env VAR`): the user's own provider key in an env var. deepsec
   stores only the variable *name*.
3. **Vercel AI Gateway** (default, `--model-auth gateway`): routes through the
   linked Vercel project's OIDC credential or `AI_GATEWAY_API_KEY`.
   Pay-as-you-go.

Check before any model step, without printing values:

```bash
which claude codex
env | grep -oE "^(AI_GATEWAY_API_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY)="
```

If no route is present, stop and ask the user how they want to authenticate.
Never start an interactive login yourself.

## Workflow

Run from the repo root. If `npx` fails with `EBADDEVENGINES`, use the repo's
package manager instead (for example `pnpm dlx deepsec`).

### 1. Init, gated before any paid step

```bash
npx -y deepsec init --plan --output json                  # read-only preview
npx -y deepsec init --yes --through coverage --output jsonl --model-auth local
```

Pick `--model-auth` from the credential order above (omit it to use the
gateway default). `--through coverage` installs the workspace, studies the
code, generates matchers and runs the final regex scan, then **stops before
AI processing**. Parse each JSON line; on a `needs_input` event, show the
message and actions to the user rather than inventing a fix.

`init` creates a `.deepsec/` workspace with its **own `.gitignore`**. Do not
ignore the whole folder: upstream expects `INFO.md`, `SETUP.md`,
`deepsec.config.ts` and `generated-matchers.ts` to be committed, while run
data, reports, `.env.local` and `.vercel/` stay ignored. To create only the
skeleton for review, use `npx -y deepsec init --scaffold-only`.

### 2. Author `INFO.md`: the highest-leverage step

Setup drafts `.deepsec/data/<project>/INFO.md`; review and tighten it before
any paid step. It is injected into the AI prompt for every batch, so signal
density matters.

**Budget: 50 to 100 lines.** Five sections:

- **What this codebase does.** Two or three sentences. Stack and surface area
  (e.g. "React SPA plus 4 serverless API routes on Vercel"). Include the
  business-critical assets or user outcomes that would matter if compromised.
- **Auth shape.** Every auth boundary in one place. Helper names, not
  line numbers. If there is no user auth, say so explicitly. Note trust
  boundaries and privileged operations.
- **Threat model.** What an attacker would actually want, ranked by impact
  (financial > reputational > data). Include sensitive data, externally
  reachable interfaces, and material business or governance concerns.
- **Project-specific patterns to flag.** Three to five patterns the built-in
  matchers will not know about: custom middleware, internal helpers,
  env-var-driven recipient lists, prompt-injection envelopes for AI
  endpoints, build/release scripts, package-publishing flows, CI secrets,
  artifact-signing/provenance gaps, etc.
- **Known false-positives.** Patterns that *look* dangerous but are
  intentional. Include expected mitigations when they explain why something
  is safe. Saves the AI from wasted investigation cycles.

**Rules:** No line numbers. Max 5 paths per list. Skip generic CWE
categories; built-in matchers already cover SSRF, SQLi, and XSS.

The per-project `SETUP.md` deepsec generates next to `INFO.md` has the
same rubric. Read it.

### 3. Scan (free)

```bash
cd .deepsec && pnpm deepsec scan
pnpm deepsec status          # where things stand
```

Reports candidate count at the end:

```
Scan complete. Run: <run-id>  Candidates: 40
```

**Stop here. Show the count to the user before incurring AI cost.**
For >200 candidates on a monorepo, consider scoping `process` to specific
subdirs by editing `data/<project>/project.json`'s `target`.

Report this status block to the user verbatim before requesting approval
to spend money on `process`:

```text
deepsec scan complete.
Candidates: <n>
Scope: <target>
Cost note: process is the paid AI step.
Recommendation: <process now | narrow scope first | enrich INFO.md first>
Need approval before running process.
```

### 4. Process (AI, costs money)

```bash
cd .deepsec && pnpm deepsec setup --through process --max-cost-usd 50 --max-duration 2h
```

`process` takes no cost cap in 2.3.16; `--limit <n>` bounds a direct run by
files (`--limit 50` first calibrates, per the upstream FAQ).

Streams a per-batch tally. Long-running on medium repos, so background the
shell and read the report when it finishes. Interrupted runs resume where
they left off.

**PR-review mode (scoped to changed files):**

```bash
pnpm deepsec process --diff origin/main            # diff vs branch
pnpm deepsec process --diff-staged                 # index vs HEAD
pnpm deepsec process --diff-working                # uncommitted + untracked
pnpm deepsec process --files src/auth.ts,src/api.ts
pnpm deepsec process --diff origin/main --comment-out review.md   # PR-comment markdown
```

Direct mode exit codes: `0` = no **net-new** findings, `1` = at least one
net-new finding (not an error), anything else = runtime error. Pre-existing
findings on touched files don't count, so `process --diff` is the supported
way to gate a PR. See upstream
[`docs/reviewing-changes.md`](https://github.com/vercel-labs/deepsec/blob/main/docs/reviewing-changes.md).

**Isolated fan-out (optional):** `pnpm deepsec sandbox process --project-id
<id> --sandboxes 10 --concurrency 4` runs on Vercel Sandbox microVMs. Model
keys stay host-side. It needs a real token (not a local login), and sandbox
usage is billable: get approval first.

### 4a. Vercel pre-ship mode (preferred for deployed Vercel apps)

For a repo deployed on Vercel: `vercel pull`, `vercel build`, run
`process --diff origin/main` against the exact change, and deploy the
prebuilt output only after the gate passes. Steps and caveats are in
[references/vercel-pre-ship.md](references/vercel-pre-ship.md). This is a gate
against net-new validated findings, not proof of zero vulnerabilities.

### 4b. Triage (optional, cheaper P0/P1/P2 classification)

```bash
cd .deepsec && pnpm deepsec triage --severity MEDIUM --limit 100 --model claude-haiku-4-5
```

Claude-only, no code reading, defaults to `claude-sonnet-4-6` and `MEDIUM`.
It is still a model call: count it against the approved budget. Use it to
order a backlog before spending on `revalidate`.

### 5. Revalidate (recommended)

```bash
cd .deepsec && pnpm deepsec revalidate --min-severity HIGH --limit 30   # paid; bound it
```

Re-runs the AI against each finding with adversarial framing to cull
false positives. Cheaper than `process` (only re-evaluates findings).

### 5b. Triangulate cited references (Reference discipline)

Before emitting a finding that cites a standard or external URL, verify the
citation still loads and supports the claim (≤ 2 web-search queries per
finding). Details: [references/standards-anchors.md](references/standards-anchors.md).

### 5c. Enrich (optional)

```bash
cd .deepsec && pnpm deepsec enrich
```

Adds git committer info and (with a plugin) ownership data to each
`FileRecord.gitInfo`. Powers the supply-chain and governance lenses
of the finding packet. `Maintainer / Sponsor`, `Last commit /
trust signal`, and ownership-based escalation routing. Plugin-pluggable
per upstream
[`docs/plugins.md`](https://github.com/vercel-labs/deepsec/blob/main/docs/plugins.md).

### 6. Report

```bash
cd .deepsec && pnpm deepsec report
```

Writes `data/<project>/reports/report.md` and `report.json`. Severity
buckets: `CRITICAL`, `HIGH`, `MEDIUM`, `HIGH_BUG`, `BUG`, plus `LOW` in
`export` and `metrics` (2.3.16). Every flag used here is checked against
`--help` in [references/cli-2.3.16.md](references/cli-2.3.16.md).

For one markdown file per finding (easier to triage):

```bash
pnpm deepsec export --format md-dir --out ./findings --min-severity MEDIUM
```

`pnpm deepsec metrics` gives cross-project counts (severities, types, true
positives).

## Triage and remediation

For each finding, work like a defensive operator:

1. Read the file at the cited line and verify the data flow yourself; the AI
   sometimes hallucinates exploit paths.
2. Run a separate *disprove* pass on each candidate (find the mitigation,
   the missing precondition, the failing test). Survivors become the report;
   disproved ones go into `INFO.md` "Known false-positives" with the evidence.
3. Build a defensive evidence packet, with no exploit payloads or bypass recipes. If it
   can't be safely verified in scope, mark it `needs-authorized-validation`.
4. True positive: fix in a focused commit referencing the finding id.
5. After fixes, re-run `scan` and `process --diff` to confirm closure.

Use the finding packet, the supply-chain and governance lenses, and the run
closeout template in [references/finding-packet.md](references/finding-packet.md).
The failure modes these rules respond to are in
[references/failure-modes.md](references/failure-modes.md), and the standards
anchors in [references/standards-anchors.md](references/standards-anchors.md).

## Custom matchers

Setup generates `.deepsec/generated-matchers.ts`; review and commit it. Only
hand-author more matchers **after** a confirmed true positive the built-in
and generated matchers missed. See
`.deepsec/node_modules/deepsec/dist/docs/writing-matchers.md`. Grow the regex
from the confirmed finding; don't write matchers speculatively.

## Common gotchas

| Symptom | Cause / fix |
|---|---|
| `init` started spending money | Ran bare `npx deepsec init`. Use `--through coverage` and cap with `--max-cost-usd` |
| `error: unknown option '--max-cost-usd'` | `process` and `revalidate` don't take it in 2.3.16. Use `setup --through process --max-cost-usd <n>`, or `--limit <n>` |
| Exit code 2 | deepsec needs input (often `VERCEL_AUTH_REQUIRED`). Show the JSON message; the user runs `npx vercel login` |
| Exit code 3 | A cost or duration cap was hit. Re-run the same command to resume |
| `process` fails on credentials | No model route. Check `which claude codex` and the env-var names; pick a `--model-auth` |
| `EBADDEVENGINES` from npx | Repo pins another package manager. Use `pnpm dlx deepsec ...` |
| Tons of false positives | `INFO.md` too thin or missing "Known false-positives". Add 3-5 patterns and `revalidate` |
| Scan reports 0 candidates | `target` in `data/<project>/project.json` points at the wrong dir (`..` is the repo root) |
| `sandbox` rejects a local login | Sandboxes need a real token (`AI_GATEWAY_API_KEY` or equivalent) |

## Quickstart cheatsheet

```bash
npx -y deepsec init --plan --output json     # from repo root; free
npx -y deepsec init --yes --through coverage --output jsonl --model-auth local
cd .deepsec && $EDITOR data/<project>/INFO.md   # 50-100 lines
pnpm deepsec scan                            # free; report Candidates, get approval + cap
pnpm deepsec setup --through process --max-cost-usd 50   # paid AI step, capped
pnpm deepsec revalidate --min-severity HIGH --limit 30   # paid; bounded
pnpm deepsec report && pnpm deepsec export --format md-dir --out ./findings
```
