import { defineChannel, GET, HEAD } from "eve/channels";
import { CARD_URL, MCP_URL } from "../lib/card";
import { withSecurityHeaders } from "../lib/http";

/* Replaces eve's default home page with a plain-text pointer. */
const index = `deepsec-opsec: a public MCP server for the Defensive OpSec Operating Standard, by John D. Fowler.

MCP endpoint (Streamable HTTP, no sign-in): ${MCP_URL}
Server card: ${CARD_URL}
Tools: scan_gate, finding_packet, opsec_rules (read-only, deterministic, no model; nothing stored)
Skill: skill://deepsec-opsec/SKILL.md (SEP-2640 skills extension, files with sha256 digests)
Human version: https://www.deepsec-skill.dev/agents
`;
const headers = { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" };

export default defineChannel({
  routes: [
    GET("/", async () => withSecurityHeaders(new Response(index, { headers }))),
    HEAD("/", async () => withSecurityHeaders(new Response(null, { headers }))),
  ],
});
