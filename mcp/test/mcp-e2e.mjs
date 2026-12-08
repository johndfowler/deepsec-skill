// End-to-end check of a running server with the AI SDK MCP client.
// Usage: node test/mcp-e2e.mjs <mcp-url>     (e.g. https://mcp.deepsec-skill.dev/mcp)
// Checks tools/list, every tool, input rejection, and the SEP-2640 skill: served bytes and
// sha256 digests must equal ../skills/deepsec-opsec in this repo.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createMCPClient } from "@ai-sdk/mcp";

const url = process.argv[2] ?? "http://localhost:4311/mcp";
const skillDir = new URL("../../skills/deepsec-opsec/", import.meta.url);
let fails = 0;
const check = (ok, what, extra = "") => { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"} ${what}${extra ? " " + extra : ""}`); };

const client = await createMCPClient({ transport: { type: "http", url } });
const tools = (await client.listTools()).tools.map((t) => t.name).sort();
check(JSON.stringify(tools) === JSON.stringify(["finding_packet", "opsec_rules", "scan_gate"]), "tools/list", tools.join(", "));

const gate = (args) => client.callTool({ name: "scan_gate", arguments: args });
const base = { candidates: 40, scope: ".", authorized: true, info_md_ready: true, mode: "full", budget_usd: 50 };
let r = await gate(base);
check(r.structuredContent?.recommendation === "process now" && r.structuredContent.status_block.startsWith("deepsec scan complete.\nCandidates: 40"), "scan_gate process now");
check(!r.structuredContent.commands.some((c) => /deepsec (process|revalidate)\b[^#]*--max-cost-usd/.test(c)), "scan_gate never puts --max-cost-usd on process");
r = await gate({ ...base, authorized: false });
check(r.structuredContent?.recommendation === "stop: not authorized" && r.structuredContent.commands.length === 0, "scan_gate stops without authorization");
r = await gate({ ...base, candidates: 900 });
check(r.structuredContent?.recommendation === "narrow scope first", "scan_gate narrows a 900-candidate full run");
r = await gate({ ...base, scope: "src; rm -rf /" });
check(r.isError === true, "scan_gate rejects a non-path scope");
r = await gate({ ...base, extra: "free text" });
check(r.isError === true, "scan_gate rejects unknown keys");

r = await client.callTool({ name: "finding_packet", arguments: { title: "Webhook signature not checked", severity: "HIGH", confidence: "medium", verified_in_scope: false, affected_asset: "api/webhooks/stripe.ts", trust_boundary: "internet -> webhook handler", impact: "Forged events could mark orders paid.", defensive_evidence: "Handler parses the body before any signature check; no call to constructEvent.", fix: "Verify the signature with the raw body before parsing.", verify: "Unit test: unsigned request gets 400." } });
const p = r.structuredContent;
check(p?.status === "needs-authorized-validation" && p.packet.split("\n").length === 12 && p.notes.some((n) => n.includes("basis_for_doubt")), "finding_packet Rule 5 tagging, 12 fields");
r = await client.callTool({ name: "finding_packet", arguments: { title: "x", severity: "SEVERE", confidence: "high", verified_in_scope: true, affected_asset: "a", trust_boundary: "b", impact: "c", defensive_evidence: "d", fix: "e", verify: "f" } });
check(r.isError === true, "finding_packet rejects a non-deepsec severity");

r = await client.callTool({ name: "opsec_rules", arguments: {} });
check(r.structuredContent?.rules?.length === 5 && r.structuredContent.version === "1.2.0", "opsec_rules five rules");

const res = await client.listResources();
const entry = res.resources.find((x) => x.uri === "skill://deepsec-opsec/SKILL.md");
check(!!entry, "resources/list has skill://deepsec-opsec/SKILL.md");
for (const rel of ["SKILL.md", "references/finding-packet.md", "references/failure-modes.md", "references/standards-anchors.md", "references/vercel-pre-ship.md"]) {
  const got = await client.readResource({ uri: `skill://deepsec-opsec/${rel}` });
  const text = got.contents[0].text;
  const want = readFileSync(new URL(rel, skillDir), "utf8");
  check(text === want, `resources/read ${rel} byte-identical`, createHash("sha256").update(text).digest("hex").slice(0, 12));
}
await client.close();

// SEP-2640 skills/list over raw JSON-RPC (the AI SDK client has no skills/* helper yet).
const rpc = await fetch(url, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-11-25" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "skills/list", params: {} }) });
const body = await rpc.text();
const json = JSON.parse(body.startsWith("{") ? body : body.split("\n").find((l) => l.startsWith("data:")).slice(5));
const skill = json.result?.skills?.find((s) => s.uri === "skill://deepsec-opsec/SKILL.md");
const digests = Object.fromEntries((skill?.resources ?? []).map((x) => [x.uri.replace("skill://deepsec-opsec/", ""), x.sha256 ?? x.digest]));
const want = "sha256:" + createHash("sha256").update(readFileSync(new URL("SKILL.md", skillDir))).digest("hex");
check(!!skill, "skills/list lists deepsec-opsec");
check(JSON.stringify(Object.values(digests)).includes(want.slice(7)), "skills/list SKILL.md digest matches the repo", JSON.stringify(skill?.resources?.[0] ?? json.error ?? {}).slice(0, 160));

// Both handshakes report this server's version, not the framework's.
const want_version = JSON.parse(readFileSync(new URL("../package.json", import.meta.url))).version;
const raw = async (method, headers, params) => {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...headers }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  const t = await res.text();
  return JSON.parse(t.startsWith("{") ? t : t.split("\n").find((l) => l.startsWith("data:")).slice(5));
};
const init = await raw("initialize", {}, { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "e2e", version: "1" } });
check(init.result?.serverInfo?.version === want_version, "initialize serverInfo.version", init.result?.serverInfo?.version);
const disc = await raw("server/discover", { "mcp-protocol-version": "2026-07-28", "mcp-method": "server/discover" }, { _meta: { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientInfo": { name: "e2e", version: "1" }, "io.modelcontextprotocol/clientCapabilities": {} } });
const dv = disc.result?._meta?.["io.modelcontextprotocol/serverInfo"]?.version;
check(dv === want_version, "server/discover serverInfo.version", dv);

console.log(fails ? `${fails} FAILED` : "all passed");
process.exit(fails ? 1 : 0);
