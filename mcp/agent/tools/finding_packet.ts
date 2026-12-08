import { defineTool } from "eve/tools";
import { TOOL_TEXT, findingInput, findingOutput, findingPacket } from "../lib/opsec";

export default defineTool({
  description: TOOL_TEXT.finding_packet.description,
  inputSchema: findingInput,
  outputSchema: findingOutput,
  label: false,
  execute(input) {
    return findingPacket(input);
  },
  toModelOutput(out) {
    return { type: "text", value: `Placement: ${out.placement} (${out.status})\n\n${out.packet}\n\nNotes: ${out.notes.join(" ")}${out.extend_with.length ? "\nExtend with: " + out.extend_with.join("; ") : ""}` };
  },
});
