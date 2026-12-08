import { none } from "eve/channels/auth";
import { mcpChannel } from "eve/channels/mcp";
import { SERVER_VERSION } from "../lib/card";
import { withSecurityHeaders } from "../lib/http";

/* Public, anonymous MCP server: tools and one skill, no agent.
   agent: false  -> no agent_start/get/update/cancel, so no model turns, no workflow runs, no AI Gateway spend.
   tools: true   -> publishes scan_gate, finding_packet, opsec_rules (deterministic, read-only) for direct calls.
   skills: true  -> serves agent/skills/deepsec-opsec as SEP-2640 skill:// resources (size + sha256 per file).
   none()        -> anonymous; tool sessions are denied for anonymous callers, so no shared state. */
const channel = mcpChannel({
  auth: none(),
  route: "/mcp",
  agent: false,
  tools: true,
  skills: true,
});

/* eve fills serverInfo.version with its own package version, not this server's. Rewrite it to the
   server's version (the one the server card states) so initialize and the card always agree.
   Only JSON / SSE replies are touched; replies are finite (stateless, tools-only, no long streams). */
/* Matches initialize's "serverInfo" and server/discover's "_meta"."io.modelcontextprotocol/serverInfo" (2026-07-28). */
const SERVER_INFO_VERSION = /("(?:io\.modelcontextprotocol\/)?serverInfo"\s*:\s*\{[^{}]*?"version"\s*:\s*")[^"]*(")/g;
async function withServerVersion(res: Response): Promise<Response> {
  const type = res.headers.get("content-type") ?? "";
  if (res.body === null || !(type.includes("application/json") || type.includes("text/event-stream"))) return res;
  const text = await res.text();
  if (!text.includes("serverInfo")) return new Response(text, { headers: res.headers, status: res.status, statusText: res.statusText });
  const headers = new Headers(res.headers);
  headers.delete("content-length");
  return new Response(text.replace(SERVER_INFO_VERSION, `$1${SERVER_VERSION}$2`), { headers, status: res.status, statusText: res.statusText });
}

/* Documented wrap pattern (channels/custom: "Wrap an existing channel's routes"): keep method and path, add headers. */
export default {
  ...channel,
  routes: channel.routes.map((route) =>
    route.transport === "websocket"
      ? route
      : { ...route, handler: async (request: Request, args: Parameters<typeof route.handler>[1]) => withSecurityHeaders(await withServerVersion(await route.handler(request, args))) },
  ),
} as typeof channel;
