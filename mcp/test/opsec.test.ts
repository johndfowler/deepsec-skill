// Unit tests: node --test test/*.test.ts (Node 24+ runs TypeScript directly).
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { findingPacket, opsecRules, scanGate, SKILL_VERSION, STANDARD_VERSION } from "../agent/lib/opsec.ts";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const base = { candidates: 40, scope: ".", authorized: true, info_md_ready: true, mode: "full" as const, budget_usd: 50 };

test("scan gate: decision order", () => {
  assert.equal(scanGate({ ...base, authorized: false, candidates: 0 }).recommendation, "stop: not authorized");
  assert.equal(scanGate({ ...base, candidates: 0 }).recommendation, "stop: nothing to process");
  assert.equal(scanGate({ ...base, candidates: 201 }).recommendation, "narrow scope first");
  assert.equal(scanGate({ ...base, candidates: 201, mode: "scoped" }).recommendation, "process now");
  assert.equal(scanGate({ ...base, info_md_ready: false }).recommendation, "enrich INFO.md first");
  assert.equal(scanGate(base).recommendation, "process now");
});

test("scan gate: verbatim status block matches the standard", () => {
  const std = readFileSync(here("../../public/standard.md"), "utf8");
  const tpl = /## The Scan Gate[\s\S]*?```text\n([\s\S]*?)```/.exec(std)![1].trim().split("\n");
  const out = scanGate(base).status_block!.split("\n");
  assert.equal(out.length, tpl.length);
  for (let i = 0; i < tpl.length; i++) {
    const [label] = tpl[i].split("<");
    assert.ok(out[i].startsWith(label), `line ${i}: ${out[i]} vs ${tpl[i]}`);
  }
  assert.equal(scanGate({ ...base, authorized: false }).status_block, null);
});

test("scan gate: cost reference and caps", () => {
  const r = scanGate({ ...base, candidates: 500, mode: "scoped", budget_usd: 100 });
  assert.deepEqual([r.reference_cost_usd!.low, r.reference_cost_usd!.high], [125, 300]);
  assert.ok(r.cap_note?.includes("--limit 166"));
  for (const c of r.commands) assert.doesNotMatch(c, /deepsec (process|revalidate)\b[^#]*--max-cost-usd/);
  assert.ok(r.commands.some((c) => c.includes("setup --through process --max-cost-usd 100")));
  const d = scanGate({ ...base, mode: "diff" });
  assert.ok(d.commands.some((c) => c.startsWith("pnpm deepsec process --diff origin/main --limit 83")));
  assert.equal(scanGate({ ...base, authorized: false }).commands.length, 0);
});

test("scan gate: strict input", () => {
  assert.throws(() => scanGate({ ...base, scope: "a b" }));
  assert.throws(() => scanGate({ ...base, candidates: -1 }));
  assert.throws(() => scanGate({ ...base, extra: 1 } as never));
});

test("finding packet: 12 fields, Rule 5", () => {
  const f = { title: "t", severity: "HIGH" as const, confidence: "high" as const, verified_in_scope: true, affected_asset: "a", trust_boundary: "b", impact: "c", defensive_evidence: "d", fix: "e", verify: "g" };
  const tpl = readFileSync(here("../../skills/deepsec-opsec/references/finding-packet.md"), "utf8");
  const labels = /```text\n([\s\S]*?)```/.exec(tpl)![1].trim().split("\n").map((l) => l.split(":")[0]);
  const r = findingPacket(f);
  assert.deepEqual(r.packet.split("\n").map((l) => l.split(":")[0]), labels);
  assert.equal(r.placement, "report");
  assert.equal(findingPacket({ ...f, confidence: "low" }).placement, "speculative appendix");
  const u = findingPacket({ ...f, verified_in_scope: false, confidence: "medium" });
  assert.equal(u.status, "needs-authorized-validation");
  assert.ok(u.notes.some((n) => n.includes("basis_for_doubt")));
  assert.throws(() => findingPacket({ ...f, severity: "SEVERE" as never }));
});

test("rules: five, anchors exist in standard.md", () => {
  const std = readFileSync(here("../../public/standard.md"), "utf8");
  const r = opsecRules();
  assert.equal(r.rules.length, 5);
  for (const rule of r.rules) assert.ok(std.includes(`{#${rule.id}}`), rule.id);
  for (const t of r.templates) assert.ok(std.includes(`{#${t.url.split("#")[1]}}`), t.url);
  assert.equal(r.version, STANDARD_VERSION);
  assert.ok(std.includes(`Version ${STANDARD_VERSION}`) || std.includes(`v${STANDARD_VERSION}`));
});

test("versions agree", () => {
  const skill = readFileSync(here("../../skills/deepsec-opsec/SKILL.md"), "utf8");
  assert.ok(skill.includes(`version: "${SKILL_VERSION}"`));
  assert.equal(JSON.parse(readFileSync(here("../package.json"), "utf8")).version, SKILL_VERSION);
});

test("skill copy served over MCP is byte-identical", () => {
  const src = here("../../skills/deepsec-opsec/");
  const dst = here("../agent/skills/deepsec-opsec/");
  const walk = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)).map((x) => join(n, x)) : [n]));
  assert.deepEqual(walk(dst).sort(), walk(src).sort());
  for (const f of walk(src)) assert.ok(readFileSync(join(src, f)).equals(readFileSync(join(dst, f))), f);
});

test("committed WebMCP bundle is current", async () => {
  const { bundle } = await import("../scripts/build-webmcp.mjs");
  assert.equal(await bundle(), readFileSync(here("../../public/js/webmcp.js"), "utf8"));
});
