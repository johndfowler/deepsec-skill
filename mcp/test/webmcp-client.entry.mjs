// Browser-side check bundled by test/webmcp_check.py: the AI SDK MCP client talks to the page's
// WebMCP tools through Experimental_WebMCPTransport (@ai-sdk/mcp >= 2.0.104). No server involved.
import { createMCPClient, Experimental_WebMCPTransport } from "@ai-sdk/mcp";

window.runWebMCPCheck = async () => {
  const client = await createMCPClient({ transport: new Experimental_WebMCPTransport({ modelContext: document.modelContext }) });
  const list = await client.listTools();
  const out = { tools: list.tools.map((t) => ({ name: t.name, readOnly: t.annotations?.readOnlyHint ?? null })) };
  const gate = await client.callTool({ name: "deepsec_scan_gate", arguments: { candidates: 40, scope: "src/auth", authorized: true, info_md_ready: false, mode: "scoped", budget_usd: 20 } });
  out.gate = gate.structuredContent ?? JSON.parse(gate.content?.[0]?.text ?? "null");
  const bad = await client.callTool({ name: "deepsec_scan_gate", arguments: { candidates: -1 } }).catch((e) => ({ threw: String(e) }));
  out.bad = { isError: bad.isError ?? null, threw: bad.threw ?? null };
  const rules = await client.callTool({ name: "deepsec_opsec_rules", arguments: {} });
  out.rules = (rules.structuredContent ?? JSON.parse(rules.content?.[0]?.text ?? "null"))?.rules?.length;
  await client.close();
  return out;
};
