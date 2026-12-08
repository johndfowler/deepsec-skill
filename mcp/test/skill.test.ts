// Skill checks: node --test test/*.test.ts
// The flag lint exists because releases before 3.0.0 told agents to run `process --max-cost-usd`,
// which deepsec 2.3.16 rejects. Every `deepsec <command> --flag` in the skill must exist in that
// command's --help (fixtures/deepsec-2.3.16-help.txt, captured 2026-12-08).
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SKILL = fileURLToPath(new URL("../../skills/deepsec-opsec/", import.meta.url));
const files = ["SKILL.md", ...readdirSync(join(SKILL, "references")).map((f) => `references/${f}`)];
const read = (f: string) => readFileSync(join(SKILL, f), "utf8");

const help = readFileSync(fileURLToPath(new URL("fixtures/deepsec-2.3.16-help.txt", import.meta.url)), "utf8");
const flags = new Map<string, Set<string>>();
for (const block of help.split(/^===== deepsec /m).slice(1)) {
  const cmd = block.split(/\s/)[0];
  flags.set(cmd, new Set([...block.matchAll(/^\s+(?:-\w, )?(--[a-z][a-z0-9-]*)/gm)].map((m) => m[1]).concat("--help")));
}
const COMMANDS = [...flags.keys()];

test("frontmatter meets the Agent Skills format", () => {
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(read("SKILL.md"))![1];
  const name = /^name: (.+)$/m.exec(fm)![1];
  const desc = /^description: (.+)$/m.exec(fm)![1];
  assert.equal(name, "deepsec-opsec");
  assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.ok(desc.length >= 1 && desc.length <= 1024, `description ${desc.length} chars`);
  for (const key of fm.split("\n").filter((l) => /^\S/.test(l)).map((l) => l.split(":")[0])) {
    assert.ok(["name", "description", "license", "compatibility", "metadata", "allowed-tools"].includes(key), key);
  }
});

test("SKILL.md stays under 500 lines", () => {
  assert.ok(read("SKILL.md").split("\n").length <= 500);
});

test("relative links resolve", () => {
  for (const f of files) {
    for (const m of read(f).matchAll(/\]\(((?!https?:|mailto:|#)[^)\s]+)\)/g)) {
      const target = join(dirname(join(SKILL, f)), m[1].split("#")[0]);
      assert.ok(existsSync(target), `${f} -> ${m[1]}`);
    }
  }
});

test("every deepsec flag in the skill exists in 2.3.16 --help", () => {
  const bad: string[] = [];
  let checked = 0;
  for (const f of files) {
    for (const line of read(f).split("\n")) {
      // full commands: pnpm deepsec x, npx -y deepsec x, pnpm dlx deepsec x
      const uses = [...line.matchAll(/deepsec(?:@[\d.]+)? (\w[\w-]*)((?: [^|`#&]*)?)/g)].map((m) => [m[1], m[2]]);
      // short forms in prose, e.g. `process --diff origin/main`
      for (const m of line.matchAll(/`(init|setup|scan|process|revalidate|triage|report|export|status|metrics|enrich|sandbox) (--[^`]*)`/g)) uses.push([m[1], " " + m[2]]);
      for (const [cmd, rest] of uses) {
        if (!COMMANDS.includes(cmd)) continue;
        for (const fl of rest.match(/(?<![\w-])--[a-z][a-z0-9-]*/g) ?? []) {
          checked++;
          if (!flags.get(cmd)!.has(fl)) bad.push(`${f}: deepsec ${cmd} ${fl}`);
        }
      }
    }
  }
  assert.ok(checked > 30, `only ${checked} flags found`);
  assert.deepEqual(bad, []);
});

test("process and revalidate never carry --max-cost-usd", () => {
  for (const f of files) assert.doesNotMatch(read(f), /deepsec (process|revalidate)[^\n|`#]*--max-cost-usd/, f);
});

// Since Claude Code 2.1.277 (2026-09-18) AGENTS.md is project instructions when no CLAUDE.md exists,
// so every instruction file is live agent config and stays in scope (v3.0.1).
test("agent instruction files are in scope, with the precedence rule", () => {
  const precedence = read("SKILL.md");
  const list = read("references/checklists.md");
  for (const f of ["CLAUDE.md", "CLAUDE.local.md", "AGENTS.md", ".claude/AGENTS.md"]) {
    assert.ok(precedence.includes("`" + f + "`"), `SKILL.md precedence list lacks ${f}`);
    assert.ok(list.includes("`" + f + "`"), `checklists.md lacks ${f}`);
  }
  assert.match(list, /means Claude Code reads those and not `AGENTS\.md`/);
  assert.match(list, /claude-md-and-agents-md/);
});
