import { defineAgent } from "eve";

/* No model turns are reachable: the only channel is the MCP channel with agent: false,
   and there is no eve HTTP session channel file (see channels/). The model below is the
   scaffold default and is never called. */
export default defineAgent({
  model: "openai/gpt-6-luna-fast",
  reasoning: "high",
});
