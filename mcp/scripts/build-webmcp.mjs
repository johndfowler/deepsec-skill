// Bundle webmcp/register.ts (+ agent/lib/opsec.ts + zod) into ../public/js/webmcp.js for the static site.
// The output is committed; test/webmcp.test.ts rebuilds in memory and checks it matches.
import { build } from "esbuild";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const NAMES = { deepsec_scan_gate: ["scanGateInput", "scanGateOutput"], deepsec_finding_packet: ["findingInput", "findingOutput"], deepsec_opsec_rules: ["rulesInput", "rulesOutput"] };

async function schemas() {
  const { z } = await import("zod");
  const lib = await import(fileURLToPath(new URL("../agent/lib/opsec.ts", import.meta.url)));
  const out = {};
  for (const [name, [i, o]] of Object.entries(NAMES)) {
    out[name] = { input: z.toJSONSchema(lib[i], { io: "input" }), output: z.toJSONSchema(lib[o], { io: "output" }) };
  }
  return out;
}

export async function bundle() {
  const json = JSON.stringify(await schemas());
  const r = await build({
    plugins: [{ name: "schemas", setup(b) {
      b.onResolve({ filter: /^virtual:schemas$/ }, () => ({ path: "schemas", namespace: "virtual" }));
      b.onLoad({ filter: /.*/, namespace: "virtual" }, () => ({ contents: json, loader: "json" }));
    } }],
    entryPoints: [fileURLToPath(new URL("../webmcp/register.ts", import.meta.url))],
    bundle: true, format: "iife", platform: "browser", target: "es2022", minify: true,
    legalComments: "eof", write: false, charset: "utf8",
    banner: { js: "/* deepsec-opsec WebMCP tools v3.0.1, MIT, https://github.com/johndfowler/deepsec-skill (source: mcp/webmcp/register.ts). Bundles zod (MIT). */" },
  });
  return r.outputFiles[0].text;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = fileURLToPath(new URL("../../public/js/webmcp.js", import.meta.url));
  const js = await bundle();
  writeFileSync(out, js);
  console.log(`wrote ${out} (${js.length} bytes)`);
}
