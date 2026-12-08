/* MCP Server Card (SEP-2127; schema github.com/modelcontextprotocol/experimental-ext-server-card).
   Public metadata only: no credentials, no internal endpoints. Primitives are left to tools/list and skills/list. */
import { SKILL_VERSION } from "./opsec";

export const ORIGIN = "https://mcp.deepsec-skill.dev";
export const MCP_URL = `${ORIGIN}/mcp`;
export const CARD_URL = `${MCP_URL}/server-card`;
export const SERVER_NAME = "dev.deepsec-skill/deepsec-opsec";
export const SERVER_VERSION = SKILL_VERSION;

export const SERVER_CARD = {
  $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
  name: SERVER_NAME,
  version: SERVER_VERSION,
  title: "deepsec-opsec",
  description: "The Defensive OpSec Operating Standard for deepsec as MCP tools (scan gate, finding packet, rules) plus the deepsec-opsec skill over skill://.",
  websiteUrl: "https://www.deepsec-skill.dev/agents",
  icons: [{ src: "https://www.deepsec-skill.dev/favicon.svg", mimeType: "image/svg+xml", sizes: ["any"] }],
  remotes: [{ type: "streamable-http", url: MCP_URL, supportedProtocolVersions: ["2026-07-28", "2025-11-25"] }],
} as const;

export const AI_CATALOG = {
  specVersion: "1.0",
  entries: [{ identifier: "urn:air:deepsec-skill.dev:mcp:deepsec-opsec", type: "application/mcp-server-card+json", url: CARD_URL }],
} as const;
