/* WebMCP: register the deepsec-opsec tools with the browser's document.modelContext
   (W3C WebML CG draft, https://webmachinelearning.github.io/webmcp/), so an agent working in
   this tab can call them. Same pure functions as the MCP server (agent/lib/opsec.ts).
   Runs entirely in the page: no network, no storage, no model. In browsers without WebMCP it does nothing.
   Built to public/js/webmcp.js by scripts/build-webmcp.mjs. */
// JSON Schemas are generated from the same Zod schemas at build time (scripts/build-webmcp.mjs).
import SCHEMAS from "virtual:schemas";
import {
  TOOL_TEXT,
  findingInput,
  findingOutput,
  findingPacket,
  opsecRules,
  rulesInput,
  rulesOutput,
  scanGate,
  scanGateInput,
  scanGateOutput,
} from "../agent/lib/opsec";

type ModelContext = { registerTool(tool: object, options?: { signal?: AbortSignal }): Promise<void>; waitForToolsUntil?(p: Promise<unknown>): void };

const tools = [
  { name: "deepsec_scan_gate", ...TOOL_TEXT.scan_gate, input: scanGateInput, output: scanGateOutput, run: (i: unknown) => scanGate(i as never), untrusted: false },
  { name: "deepsec_finding_packet", ...TOOL_TEXT.finding_packet, input: findingInput, output: findingOutput, run: (i: unknown) => findingPacket(i as never), untrusted: true },
  { name: "deepsec_opsec_rules", ...TOOL_TEXT.opsec_rules, input: rulesInput, output: rulesOutput, run: () => opsecRules(), untrusted: false },
];

export async function register(mc: ModelContext | undefined = (document as unknown as { modelContext?: ModelContext }).modelContext) {
  if (!mc || typeof mc.registerTool !== "function") return 0;
  let n = 0;
  for (const t of tools) {
    await mc.registerTool({
      name: t.name,
      title: t.title,
      description: t.description,
      inputSchema: SCHEMAS[t.name].input,
      outputSchema: SCHEMAS[t.name].output,
      annotations: { readOnlyHint: true, untrustedContentHint: t.untrusted },
      // Zod validates inside each function; a bad input rejects with the Zod message.
      execute: async (input: unknown) => t.run(t.input.parse(input ?? {})),
    });
    n++;
  }
  return n;
}

if (typeof document !== "undefined") {
  const mc = (document as unknown as { modelContext?: ModelContext }).modelContext;
  const ready = register(mc).catch(() => 0);
  // Spec: tell agents tools are still arriving (not in every implementation yet).
  if (mc && typeof mc.waitForToolsUntil === "function") mc.waitForToolsUntil(ready);
}
