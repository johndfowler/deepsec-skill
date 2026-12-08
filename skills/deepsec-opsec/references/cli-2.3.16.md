# deepsec 2.3.16 flag matrix (verified)

Captured from `npx deepsec@2.3.16 <command> --help` on 2026-12-08. When the
installed version differs, re-run `--help` and trust it over this table.

| Command | Paid? | Cost / duration cap | Bound by files | Severity filter | Notes |
|---|---|---|---|---|---|
| `init` | Yes, unless `--through coverage` | `--max-cost-usd`, `--max-duration` | | | Bare `init` runs the paid review unattended |
| `setup` | Yes (resumes phases) | `--max-cost-usd`, `--max-duration` | | | `--through install\|login\|threat-model\|coverage\|process`, `--status` |
| `scan` | No | | | | `--matchers <slugs>`, `--root` |
| `process` | Yes | **none** (`--max-cost-usd` is rejected) | `--limit <n>` | | `--diff <ref>`, `--diff-staged`, `--diff-working`, `--files`, `--files-from`, `--filter`, `--only-slugs`, `--skip-slugs`, `--comment-out` |
| `revalidate` | Yes | **none** | `--limit <n>` | `--min-severity` | `--only-slugs`, `--skip-slugs`, `--filter`, `--force` |
| `triage` | Yes (Claude) | none | `--limit <n>` findings | `--severity` (default `MEDIUM`) | Default model `claude-sonnet-4-6`; no code reading |
| `report` | No | | | | `--run-id` |
| `export` | No | | | `--min-severity`, `--only-severity` | `--format json\|md-dir`, `--since <iso>`, `--discovered-today` |
| `status` | No | | | | |
| `metrics` | No | | | `--min-severity` (default `LOW`) | |
| `enrich` | No model | | | | git history and ownership |
| `sandbox` | Yes (Vercel Sandbox) | | | | needs a real token; billable |

Severity strings deepsec accepts: `CRITICAL`, `HIGH`, `MEDIUM`, `HIGH_BUG`,
`BUG`, `LOW` (`LOW` appears in `export` and `metrics`). The standard's tier
table lists the first five; treat `LOW` as below `BUG`.

Direct mode (`process --diff ...`): the help text says it exits `1` if any
finding is produced, so CI can gate on it.

Cap pattern that works in 2.3.16:

```bash
cd .deepsec
pnpm deepsec process --limit 50                                   # calibrate (FAQ advice)
pnpm deepsec setup --through process --max-cost-usd 50 --max-duration 2h
pnpm deepsec revalidate --min-severity HIGH --limit 30
pnpm deepsec triage --severity MEDIUM --limit 100
```
