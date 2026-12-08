import { defineTool } from "eve/tools";
import { TOOL_TEXT, opsecRules, rulesInput, rulesOutput } from "../lib/opsec";

export default defineTool({
  description: TOOL_TEXT.opsec_rules.description,
  inputSchema: rulesInput,
  outputSchema: rulesOutput,
  label: false,
  execute() {
    return opsecRules();
  },
  toModelOutput(out) {
    return { type: "text", value: `${out.standard} v${out.version}\n${out.rules.map((r) => `${r.n}. ${r.title}: ${r.rule} (${r.url})`).join("\n")}\nTemplates: ${out.templates.map((t) => t.name).join(", ")}.` };
  },
});
