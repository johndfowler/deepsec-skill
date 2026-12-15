# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Semver: MAJOR rewrites the five rules, breaks how the skill is invoked (its name), or changes the commands it instructs incompatibly; MINOR adds a top-level capability, PATCH refines. From 2.0.0 the skill and the standard carry separate version numbers; the standard stays on the v1 rules line.

## [Unreleased]

### Changed (reference)
- `references/burgee.md` step 1 installs burgee with Homebrew first (`brew install johndfowler/tap/burgee`, published from burgee 1.0.0), keeps the build from source as the other way, and links burgee's Releases page and VERIFY.md. It still says burgee isn't on the npm registry.
- `references/burgee.md` now matches burgee's README and write-up (johndfowler.com/blog/burgee): tier 3 is "refused when fx asks", not "never runs"; burgee is tested live only on fx 0.0.19 and 0.0.20 (it no longer says it works with any ACP agent); it is built from source (not `npm install -g github:…#v0.1.0`); the test path is `packages/core/test/core.test.ts`; the limits add fx's unasked file reads with an fx read rule, and point to burgee's known gaps.

## [3.1.1] - 2026-12-08
Patch: one MCP server fix and one site copy change. The five rules, templates, standard text (v1.2.0), canary and MCP tool contracts are unchanged.

### Fixed (MCP server)
- `server/discover` (MCP 2026-07-28) reported the framework's version (1.10.0) in `_meta."io.modelcontextprotocol/serverInfo"` instead of the server's. It now reports the same version as `initialize` and the server card. `test/mcp-e2e.mjs` checks both handshakes.

### Changed (site)
- Removed a quoted social post about `CLAUDE.md` and its link from the home page, `standard.md`, `claude-md-snippet.md` and ADR-0002. The paragraph keeps the sourced facts that stand on their own: Claude Code reads `AGENTS.md` since 2.1.277 (2026-09-18), and the Agentic AI Foundation link.

## [3.1.0] - 2026-12-08
Minor: a new reference. The five rules, templates, standard text (v1.2.0), canary and MCP tool contracts are unchanged.

### Added
- `references/burgee.md`, "Gating fx with deepsec-opsec": run the fx coding agent (vercel-labs/fx) behind burgee (github.com/johndfowler/burgee), a deterministic permission gate on the Agent Client Protocol. A `burgee.json` that lists deepsec's free commands (`scan`, `status`, `report`, `export`, `init --plan`) as routine leaves every paid step (`setup --through process`, `process`, `revalidate`, `triage`, bare `init`) in tier 2, so a person approves the spend: the scan gate, enforced by the tool. burgee's tests check that exact list.
- Linked from SKILL.md, the home page "What's new", `llms.txt` and the sitemap.
- Version 3.1.0 in skill metadata, MCP server card and `serverInfo`, WebMCP banner, site.

## [3.0.1] - 2026-12-08
Patch: one sourcing fix and one scope clarification. The five rules, templates, standard text (v1.2.0), canary and MCP tool contracts are unchanged.

### Fixed
- Removed an unsourced line about `CLAUDE.md` (home page, `standard.md`, `claude-md-snippet.md`, ADR-0002). Replaced with a sourced fact: since Claude Code 2.1.277 (2026-09-18), Claude Code reads `AGENTS.md`, the open format governed by the Agentic AI Foundation under the Linux Foundation, when a project has no `CLAUDE.md` (https://claude.com/changelog/claude-code-reads-agents-md, https://aaif.io/projects/agents-md).

### Changed (skill)
- Agent instruction files are in scope as live agent config: `CLAUDE.md`, `.claude/CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`, `.claude/AGENTS.md` (root and subdirectories), plus `.cursor/rules` and `GEMINI.md`. Activation precedence names them; the threat sketch points at a new checklist item.
- `references/checklists.md` records Claude Code's precedence rule (default setting): any `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` in the working directory or above means `AGENTS.md` is not read; the **Project instructions** setting can change it (https://code.claude.com/docs/en/memory#agents-md).
- Test: `agent instruction files are in scope, with the precedence rule` (`mcp/test/skill.test.ts`).
- Version 3.0.1 in skill metadata, MCP server card and `serverInfo`, WebMCP banner, site.

## [3.0.0] - 2026-12-08
Major: the commands the skill tells agents to run for the paid step changed (the old ones fail on deepsec 2.3.16), and the project now ships executable tooling next to the skill. The five rules, the four templates, the standard text (v1.2.0) and the activation canary are unchanged.

### What's new since the July release (1.1.8)
- deepsec 2.x workflow (1.2.0): gated `init --through coverage`, model routes (`--model-auth local|direct|gateway`), current default models, upstream `.gitignore` policy, spec-clean frontmatter, `references/` split.
- Skill renamed `deepsec-opsec` (2.0.0) so it no longer collides with upstream's own `deepsec` skill.
- Verified cost caps, gate checklists, Security Review interop, MCP and WebMCP tools (this release, below).

### Changed (breaking)
- **Cost caps.** deepsec 2.3.16's `process` and `revalidate` reject `--max-cost-usd` (`error: unknown option '--max-cost-usd'`); only `init` and `setup` take `--max-cost-usd`/`--max-duration`. The skill now caps the paid step with `pnpm deepsec setup --through process --max-cost-usd <n> --max-duration 2h`, bounds direct runs with `--limit <n>`, and lists the error under Common gotchas. Earlier releases told agents to run `process --max-cost-usd 50`, which fails.
- **Semver note** widened: a MAJOR release also covers incompatible changes to the commands the skill instructs.

### Added (skill)
- `references/cli-2.3.16.md`: per-command flag matrix captured from `deepsec@2.3.16 --help` (caps, `--limit`, severity filters, direct-mode exit code).
- `references/checklists.md`: tick-lists for the authorization/threat-sketch gate, the scan gate, each finding, the supply-chain lens, and closeout.
- `references/vercel-security-review.md`: working next to Vercel Security Review (public beta 2026-11-02, Deep Scans 2026-12-01): approval before paid scans, pulling `vercel security vulnerabilities` into the finding packet, keeping team policies and `INFO.md` in step.
- `references/mcp-tools.md`: the MCP and WebMCP helpers.
- Triage step with `--severity` and `--limit`; `revalidate --min-severity HIGH --limit`; `LOW` severity noted (export/metrics); `export --min-severity`.
- Vercel pre-ship mode: `vercel doctor --json` first, OIDC token exchange instead of long-lived tokens in CI (2026-12-04), `vercel help search` for commands (2026-11-19).
- Supply-chain checklist covers Vercel's malicious-npm blocking (2026-11-02) and token revocation (2026-11-04) without relying on them.
- Tests (`mcp/test/`): `agentskills validate`-equivalent frontmatter checks, SKILL.md under 500 lines, every relative link resolves, and **every `deepsec <command> --flag` in the skill exists in 2.3.16's `--help`**.

### Added (tools and site)
- MCP server at `https://mcp.deepsec-skill.dev/mcp` (source `mcp/`, eve 1.10.0, Node 26): `scan_gate`, `finding_packet`, `opsec_rules`, deterministic and read-only with strict Zod inputs. No model turns (`agent: false`), no sign-in, nothing stored, 60 requests a minute per IP. Server card at `/mcp/server-card`; `/.well-known/ai-catalog.json` on the site.
- The skill served over MCP (`skills: true`, MCP Skills extension SEP-2640): `skill://deepsec-opsec/...` byte for byte, with per-file `sha256` digests.
- WebMCP: every page registers `deepsec_scan_gate`, `deepsec_finding_packet`, `deepsec_opsec_rules` with `document.modelContext` where supported; other browsers fetch only a small loader. Tested in Chromium with the AI SDK's `Experimental_WebMCPTransport`.
- `/agents` page; `llms.txt` section; sitemap entry; `/docs/vercel-announcements-2026-10-27-to-2026-12-08.md`, every Vercel announcement in that window with used / not used and why.

### Changed
- Reference triangulation detail (step 5b) moved to `references/standards-anchors.md`.

## [2.0.1] - 2026-12-08
Site accuracy patch. Skill behaviour, the five rules, templates, standard text (v1.2.0) and the activation canary are unchanged.
- **Fixed** X handle: the old, dead handle → `@johndfowler` in `rel=me`, Twitter card tags and JSON-LD `sameAs`.
- **Changed** `/agentic-stack` is now labelled an archived snapshot dated 2026-07-07 (title, description, H1, body); "live/current" wording removed. Home "before Ship SF" section put in the past tense, without the event date.
- **Fixed** page dates: `article:modified_time`, `og:updated_time` and `last-modified` now ISO 8601 and match JSON-LD `dateModified` (2026-12-08); visible "Updated" dates added where the page changed.
- **Changed** `/standard`: "v2.0 roadmap" now reads "Standard v2.0 roadmap", so it is not confused with skill v2.0.
- **Fixed** sourcing: the 1,000+ concurrent sandboxes row now links the Vercel announcement; the unsourced "20–60% legacy SAST FP rate" row and sentence were removed; the FP-rate row label now matches the source (10–20% at default settings; `revalidate` cuts it further); CISA pledge count updated to 400+ (403 listed on 2026-12-08) with a link to the signers page.
- **Fixed** accessibility: scrollable code blocks are keyboard-focusable (`tabindex="0"`), clearing axe `scrollable-region-focusable` at 390px.
- **Changed** home `og:site_name` is now `deepsec-skill.dev`, matching the other pages.
- **Fixed** dead cryptonews.net source in the stablecoin specimen and `references.json`, replaced with the BeInCrypto article it syndicated (2026-03-11, same figures).

## [2.0.0] - 2026-12-08
Breaking: the skill's name changed. The five rules, four templates, the standard text (v1.2.0) and the activation canary are unchanged.
- **Changed** the skill is renamed from `deepsec` to `deepsec-opsec`, so it no longer collides with the skill upstream deepsec ships under the name `deepsec`. Anything that invokes the skill by name must use `deepsec-opsec`. The repo, `npx skills add johndfowler/deepsec-skill`, and `https://www.deepsec-skill.dev/SKILL.md` are unchanged.
- **Changed** the skill directory moved from `skills/deepsec/` to `skills/deepsec-opsec/`, because the Agent Skills spec requires `name` to match its directory. The site copy moved from `/deepsec/` to `/deepsec-opsec/`, and `/deepsec/*` now redirects (308) there.
- **Changed** site copy, JSON-LD (`softwareVersion` 2.0.0, `alternateName`), `llms.txt`, README, SECURITY.md and file-path references updated for the new name.
- **Changed** semver note: the skill and the standard now version separately.

## [1.2.0] - 2026-12-08
Aligned with upstream deepsec 2.3.16 (npm, 2026-11-19). The five rules and four templates are unchanged. The activation canary stays on the v1.0 major line.
- **Changed** `SKILL.md` workflow for deepsec 2.x: a bare `npx deepsec init` now runs paid AI review unattended, so the skill uses `init --plan --output json`, then `init --yes --through coverage --output jsonl`, which stops before any paid step.
- **Added** spend caps (`--max-cost-usd`, `--max-duration`) and the exit codes `2` (needs input) and `3` (cap hit, resumable); `process --diff` exit codes count net-new findings only.
- **Changed** model routes: `--model-auth local` (logged-in `claude`/`codex` CLI, inferred with `which claude codex`), `direct` (own OpenAI/Anthropic key via `--ai-api-key-env`), or the default Vercel AI Gateway. Current defaults: Codex `gpt-5.5`, Claude `claude-opus-4-8`, Pi `zai/glm-5.2`, triage `claude-sonnet-4-6`; `--model-profile best|value|budget`.
- **Added** `status`, `metrics`, `sandbox` coverage. Sandbox needs a real token and is billable, so it needs approval first.
- **Fixed** `.gitignore` advice: no longer ignore all of `.deepsec/`. Upstream's scaffold ships its own `.gitignore` and expects `INFO.md`, `SETUP.md`, `deepsec.config.ts` and `generated-matchers.ts` to be committed.
- **Changed** SKILL.md frontmatter is now Agent Skills spec-clean (`name`, `description`, `license`, `compatibility`, `metadata` only); the former `security` and `do_not_trigger` blocks moved into a "Scope and permissions" section. Long reference material moved to `references/` (failure modes, finding packet and lenses, standards anchors, Vercel pre-ship mode), so SKILL.md is under 500 lines. It validates with `agentskills validate`.
- **Added** the skill defers to the installed per-version upstream docs (`.deepsec/node_modules/deepsec/SKILL.md`, `dist/docs/`) on flags.
- **Fixed** source repository restored at github.com/johndfowler/deepsec-skill with fresh history; install command and repo links work again. Site links that pointed at repo files now point at the same files on deepsec-skill.dev.
- **Fixed** security contact: GitHub private vulnerability reporting is enabled; the undeliverable `security@` mailto was removed from `security.txt`; Expires moved to 2027-12-08.
- **Fixed** author attribution reads "John D. Fowler" everywhere; removed a stray organisational attribution from `agentic-stack` and the pre-ship blog post.
- **Fixed** SEO: shorter titles and home description, broken outbound links (NIST AI 600-1, CSA MAESTRO, The Block), refreshed sitemap `lastmod`, JSON-LD `softwareVersion`/`dateModified`, and `llms.txt`.
- **Added** credit line: deepsec is © Vercel, Inc., Apache-2.0; this project is independent and not affiliated with or endorsed by Vercel.
- **Removed** `skills-lock.json` from the published site (a local dev artifact).
- Note: 1.1.7 and 1.1.8 (2026-07-07, attribution clarity and artifact split) shipped without changelog entries.

## [1.1.6] - 2026-05-08
- **Added** `specimens/deepsec-skill-self-scan.md` — second specimen, recursive: the standard applied to its own publishing surface. 5 finding packets (2 HIGH/P1, 3 MEDIUM/BUG) covering activation prompt-injection, namespace confusion / typosquatting (OWASP AST01), references.json integrity, spine URL rot, and build-chain provenance. Closes the methodology's biggest gap (third specimen category: publishing-surface review). Defensive-evidence-only.
- **Added** `references.schema.json` at repo root — JSON Schema 2020-12 canonical schema for the unified reference index. Enforces 8 required fields, hyphen-slug `id` pattern, `tier` 1–5, paired `verified_via`/`verified_on` invariant (both null or both non-null). Adopters can validate their own `references.json` with `ajv-cli` + `ajv-formats`. Fulfils the methodology's "machine-readable" claim mechanically rather than prosaically.
- **Added** `audits/2026-05-08-references-schema-validation.md` — inaugural validation audit; all 99 entries in current `references.json` pass under ajv-cli draft-2020 with ajv-formats.
- **Changed** `methodology.md` schema section now points at `references.schema.json` as canonical; prose retained as human-readable companion.
- **Changed** `vercel.json` adds Content-Type `application/schema+json` + CORS for `/references.schema.json`.
- **Changed** `sitemap.xml` adds the new specimen and the schema.
- **Changed** `index.html` nav adds entries for the second specimen and the schema.
- **Changed** `standard.md` and `deepsec/SKILL.md` frontmatter / precedence-clause version 1.1.4 → 1.1.6 (skipping 1.1.5 for the web-design HTML-only patch).
- No changes to the five rules or four templates.

Tracks 2026 frontier work: OWASP Agentic Skills Top 10 (AST01), Snyk *SKILL.md to Shell Access* (Feb 2026), CISA + 5-Eyes joint guidance (May 1), CoSAI / OASIS Open agentic IAM + ADR (May 6).

## [1.1.5] - 2026-05-07
- **Changed** web-design pass on `index.html` and `standard.html` (Vercel Web Interface Guidelines + WCAG 2.2 POUR).
- **Added** `:focus-visible` outline and `.skip-link` (skip-to-content) styles to both HTML pages.
- **Fixed** `standard.html` whole-file stale at v1.0.1 → bumped to current; title-separator artifacts (period-as-sentence-break in `<title>`, OG meta, Twitter card); literal-period artifacts in anchor list spans; capital-V version artifact in Versioning paragraph.
- **Fixed** `index.html` title-separator; schema.org `softwareVersion` 1.0.0 → current; "Version 1.0" header → current.
- HTML-only patch; no changes to the five rules or four templates.

## [1.1.4] - 2026-05-07
- **Changed** prose-style pass across all 20 published markdown and HTML files: removed all em dashes (349 instances), replaced with colons, periods, semicolons, commas, or parentheses per context. Aligns the prose register with MLA conventions where they do not conflict with technical-doc style. ISO 8601 dates kept in machine-readable contexts (JSON, YAML frontmatter, sitemap, audit-log filenames).
- **Fixed** heading-style artifacts from the bulk substitution: `Rule N`, `Tier N`, `Claim N`, `ADR-NNNN`, and `Specimen / Methodology / Audit` H1s now use `:` instead of `.` separators.
- **Fixed** `CHANGELOG.md` version-date headers use Keep-a-Changelog convention `## [X.Y.Z] - YYYY-MM-DD` (hyphen-minus, not em dash).
- **Fixed** two infinitive-fragment artifacts (`*disprove* it: to find …` instead of `*disprove* it. To find …`) in `standard.md` Rule 5 and `deepsec/SKILL.md` step 2.
- No changes to the five rules or four templates.

## [1.1.3] - 2026-05-07
- **Added** 12 sitemap entries: `SECURITY.md`, `CHANGELOG.md`, all 6 ADRs + `docs/decisions/README.md`, `audits/README.md` + the 2 audit logs.
- **Added** `vercel.json` wildcard `/(.+\\.md)` Content-Type rule. Every `.md` file in the deployed tree now renders as text/markdown with CORS open without per-file rules.
- **Changed** `specimens/stablecoin.md` Cross-reference summary trimmed from a 22-line claims table to a 4-line summary that points to the audit log + `references.json` for full claims and reproducible queries. Audit log is the canonical record; methodology keeps the worked example with queries; specimen no longer duplicates.
- **Fixed** cosmetic phrasing line in `standard.md` "How to Adopt" section: stale "this is v1.0" reworded to "v1.x.x lives at /standard.md (rules and templates unchanged across v1)".

## [1.1.2] - 2026-05-07
- **Fixed** ADR-0005:11 cited the umbrella as ADR-0004; corrected to ADR-0006.
- **Fixed** `standard.md` Decisions list omitted ADR-0006. Added with "umbrella for ADR-0004 and ADR-0005" note.
- **Fixed** `specimens/methodology.md` schema for `verified_via` only listed `"exa" | null` while `references.json` data uses `"exa"`, `"head"`, `"manual"`, and `null`. Schema documented to match data; aligned with ADR-0004's tool-agnostic principle.
- **Fixed** stale `v1.0.3` "Standard applied" / "Standard:" / canary-line refs in `deepsec/SKILL.md`, `specimens/methodology.md`, `specimens/stablecoin.md`, and `standard.md` closeout template. Bumped to v1.1.1. Historical references in changelog narrative kept.
- **Fixed** v1.1.0 changelog entry stale "15 verified" → "35 verified after the standards-spine audit round folded in".

Internal review pass (via the new `requesting-code-review` skill); no changes to the five rules or four templates.

## [1.1.1] - 2026-05-07
- **Added** PR-review mode (`process --diff`) coverage in `deepsec/SKILL.md` workflow and `standard.md` run-report section. Direct invocation, auto-creates project, CI-gating-friendly exit codes (`0` / `1`), `--comment-out` PR-comment markdown.
- **Added** `triage` (step 4b). Lightweight P0/P1/P2 classification using cheaper Claude Sonnet 4.6 default; useful pre-`process` backlog scoring.
- **Added** `enrich` (step 5c). Git committer + ownership data into `FileRecord.gitInfo`; powers supply-chain and governance lenses.
- **Changed** `deepsec/SKILL.md` cost model: Codex GPT-5.5 is now the upstream default for `process`; Claude Opus 4.7 via `--agent claude`. Both via Vercel AI Gateway.
- **Changed** `standard.md` run-report layout reference: `FileRecord` / `RunMeta` / `ProjectConfig` schemas linked to upstream [`docs/data-layout.md`](https://github.com/vercel-labs/deepsec/blob/main/docs/data-layout.md) as source of truth.
- **Changed** `deepsec/SKILL.md` frontmatter `version: "1.1.1"`.

Tracks upstream `vercel-labs/deepsec` PRs #57 (PR-review primitives), #53 (prompt reorg + 64-framework / 13-ecosystem coverage), #59 (Codex GPT-5.5 default), and #62 (deepsec source checked into the public repo).

## [1.1.0] - 2026-05-07
- **Added** Reference Discipline section in `standard.md`: 5-tier source classification, ≥ 2 independent Tier-1/2/3 source triangulation rule, 90-day `verified_on` floor.
- **Added** `/methodology` (Exa-driven cross-reference playbook) and `/references.json` (99-entry unified index; 35 entries `verified_via` / `verified_on: 2026-05-07` after the standards-spine audit round folded in).
- **Added** `docs/decisions/`: 6 ADRs (license, absorption resistance, severity tiers, Exa-as-recommended, 5-tier classification, Reference Discipline introduction).
- **Added** `audits/2026-05-07-stablecoin-cross-reference.md`: inaugural audit log; 8/8 highest-leverage claims confirmed, 5 enrichments surfaced.
- **Added** `SECURITY.md` (ISO/IEC 29147 disclosure contact).
- **Added** `deepsec/SKILL.md` step 5b (triangulate cited references) + "What this skill blocks" failure-modes section.
- **Changed** `deepsec/SKILL.md` frontmatter `version: "1.1.0"`. Activation canary stays at v1.0 per ADR-0002.

## [1.0.3] - 2026-05-06
- **Added** official run-report format aligned to upstream `deepsec`'s `data/<project>/runs/` filesystem.
- **Added** Benchmarks section (conformance / operational / outcome / adoption layers).
- **Added** May-2026 spine entries: CISA + 5-eyes joint guidance, CoSAI / OASIS agentic IAM, NIST AI Agent Standards Initiative.
- **Changed** Severity tiers locked to upstream `CRITICAL / HIGH / HIGH_BUG / MEDIUM / BUG` (ADR-0003).

## [1.0.2] - 2026-05-06
- **Added** patterns from prior-art skills: three-phase methodology, HIGH-CONFIDENCE filter, parallel false-positive filter, repo-grounded-evidence rule, security frontmatter, DO-NOT-TRIGGER clause.
- **Added** spine entries: OWASP Agentic Skills Top 10, CSA MAESTRO, Snyk *SKILL.md to Shell Access* research.

## [1.0.1] - 2026-05-06
- **Added** absorption-resistance v1.0 (ADR-0002): activation precedence, forced-acknowledgement canary, conflict-detection rule.
- **Added** `/standard/claude-md-snippet.md` adopter snippet, "Surviving your CLAUDE.md" section.

## [1.0.0] - 2026-05-06
- **Added** initial publication: 5 rules, 4 templates, standards spine, MIT, deep-linkable, applied to Vercel's `deepsec`.
