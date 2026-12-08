# deepsec-skill

**Defensive OpSec Operating Standard for agentic security review**, an MIT-licensed [agent skill](https://agentskills.io) that puts AI coding agents into a defensive-operator posture before they run Vercel's [`deepsec`](https://github.com/vercel-labs/deepsec) vulnerability scanner.

Site: **https://www.deepsec-skill.dev** · Skill: [`skills/deepsec-opsec/SKILL.md`](skills/deepsec-opsec/SKILL.md) · Standard: [`public/standard.md`](public/standard.md) · [Changelog](CHANGELOG.md)

## Install

```bash
npx skills add johndfowler/deepsec-skill
# or pin the hosted copy
npx skills add https://www.deepsec-skill.dev/SKILL.md
```

## What it adds on top of deepsec

- Authorization and scope confirmation before any scan, and a repo-grounded threat sketch.
- A cost gate: gated `deepsec init --through coverage` (a bare `npx deepsec init` starts paid AI review), the free `scan` first, the candidate count shown to the user, then the paid `process` step only with approval and a cap (`setup --through process --max-cost-usd`, or `process --limit`).
- Model-route inference: a logged-in `claude`/`codex` CLI (`--model-auth local`), your own key (`--model-auth direct`), or Vercel AI Gateway.
- Defensive-only evidence packets, supply-chain and governance lenses, `revalidate`, and a run closeout.
- Activation precedence and a canary line that survive a host project's `CLAUDE.md` / `AGENTS.md`.
- Optional agent tools (v3.0.0): the scan gate, finding packet and rules as deterministic MCP tools at `https://mcp.deepsec-skill.dev/mcp`, the skill served over MCP with `sha256` digests, and the same tools in the site's pages through WebMCP. See [/agents](https://www.deepsec-skill.dev/agents).

Tested against **deepsec 2.3.16**. When flags differ, the skill defers to the docs deepsec installs at `.deepsec/node_modules/deepsec/`.

## Repository layout

| Path | What |
|---|---|
| `skills/deepsec-opsec/` | The skill (`deepsec-opsec`): `SKILL.md` plus `references/` |
| `mcp/` | MCP server (eve) and WebMCP tools: scan gate, finding packet, rules; serves the skill over MCP. See [/agents](https://www.deepsec-skill.dev/agents) |
| `public/` | Static site source (standard, specimens, ADRs, audits, references index) |
| `scripts/build.sh` | Assembles `dist/` for Vercel (`vercel.json`) |

## Security

Report vulnerabilities privately through [GitHub private vulnerability reporting](https://github.com/johndfowler/deepsec-skill/security/advisories/new). See [SECURITY.md](SECURITY.md).

## Credits and license

- `deepsec` is © Vercel, Inc., licensed under Apache-2.0. The scanner, its AI pipeline, cost model and CLI are Vercel's work. This project is an independent wrapper. It is not affiliated with, sponsored by, or endorsed by Vercel, and it does not include deepsec source code.
- deepsec-skill is © 2026 John D. Fowler, released under the [MIT License](LICENSE).
