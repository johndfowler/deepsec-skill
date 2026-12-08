import { defineTool } from "eve/tools";
import { TOOL_TEXT, scanGate, scanGateInput, scanGateOutput } from "../lib/opsec";

export default defineTool({
  description: TOOL_TEXT.scan_gate.description,
  inputSchema: scanGateInput,
  outputSchema: scanGateOutput,
  label: false,
  execute(input) {
    return scanGate(input);
  },
  toModelOutput(out) {
    return { type: "text", value: `${out.status_block ?? "Stopped: " + out.recommendation}\n\nWhy: ${out.reasons.join(" ")}${out.cap_note ? "\nCap: " + out.cap_note : ""}${out.commands.length ? "\nAfter approval:\n" + out.commands.join("\n") : ""}\nStandard: ${out.standard}` };
  },
});
