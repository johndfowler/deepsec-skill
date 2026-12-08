// Copy the canonical skill (../skills/deepsec-opsec) into agent/skills/ so eve serves it over MCP.
// eve refuses skill symlinks that leave the app root, so this is a copy. The copy is gitignored;
// test/skill.test.ts checks it is byte-identical to the canonical files.
import { cpSync, existsSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const src = fileURLToPath(new URL("../../skills/deepsec-opsec/", import.meta.url));
const dst = fileURLToPath(new URL("../agent/skills/deepsec-opsec/", import.meta.url));
if (!existsSync(src)) {
  // Hosted build: only mcp/ was uploaded, with the copy already in place.
  if (!existsSync(dst + "SKILL.md")) throw new Error("skill source and copy are both missing");
  console.log("sync-skill: using the uploaded copy");
} else {
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true, dereference: true });
  console.log("sync-skill: copied skills/deepsec-opsec -> agent/skills/deepsec-opsec");
}
