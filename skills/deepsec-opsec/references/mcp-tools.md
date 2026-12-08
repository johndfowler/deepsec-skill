# MCP and WebMCP tools

Optional, free helpers that apply this standard deterministically. No model
runs, no sign-in, nothing is stored.

| Tool | Use it |
|---|---|
| `scan_gate` | After `scan`, before `process`. Inputs: `candidates`, `scope`, `authorized`, `info_md_ready`, `mode` (`diff`, `scoped`, `full`), `budget_usd`. Returns the verbatim status block, a recommendation, the FAQ reference cost range, and capped 2.3.16 commands. |
| `finding_packet` | For each confirmed or suspected finding. Returns the 12-field packet with Rule 5 applied. |
| `opsec_rules` | The five rules and templates, with links. |

- MCP endpoint: `https://mcp.deepsec-skill.dev/mcp` (Streamable HTTP). Claude Code: `claude mcp add --transport http deepsec-opsec https://mcp.deepsec-skill.dev/mcp`.
- The same server serves this skill as `skill://deepsec-opsec/SKILL.md` (MCP Skills extension, SEP-2640) with a `sha256` digest per file, so an agent can check it loaded the published bytes.
- In a browser with WebMCP (`document.modelContext`), pages on www.deepsec-skill.dev register the tools as `deepsec_scan_gate`, `deepsec_finding_packet`, `deepsec_opsec_rules`.

The tools never run deepsec and never replace the user's approval. If the
server is unreachable, apply the same rules by hand from this skill.
