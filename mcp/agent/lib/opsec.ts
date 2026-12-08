import { z } from "zod";

/* deepsec-opsec agent tools: pure, deterministic, read-only.
   One source for both surfaces: the eve MCP server (mcp.deepsec-skill.dev) and the
   WebMCP tools registered in the browser on www.deepsec-skill.dev (webmcp/register.ts).
   No model, no network, no storage. Text comes from the standard (public/standard.md)
   and the skill (skills/deepsec-opsec/); keep them in step. */

export const SITE = "https://www.deepsec-skill.dev";
export const STANDARD_VERSION = "1.2.0";
export const SKILL_VERSION = "3.0.1";
export const DEEPSEC_TESTED = "2.3.16";
export const FAQ_URL = "https://github.com/vercel-labs/deepsec/blob/main/docs/faq.md";

/* ---------- scan gate (standard #scan-gate) ---------- */

const scopeLabel = z
  .string()
  .regex(/^[A-Za-z0-9._/@-]{1,120}$/, "a path-like label: letters, digits, . _ / @ -, at most 120 characters");

export const scanGateInput = z.strictObject({
  candidates: z.number().int().min(0).max(1_000_000).describe("Candidate count reported by the free `deepsec scan` (\"Candidates: <n>\")."),
  scope: scopeLabel.describe("The scanned target, as a path-like label, e.g. `.` or `src/auth`."),
  authorized: z.boolean().describe("True only if the user controls this code or has written authorization to assess it (Rule 1)."),
  info_md_ready: z.boolean().describe("True if `.deepsec/data/<project>/INFO.md` is filled in per the 50-100 line rubric (#info-rubric)."),
  mode: z.enum(["diff", "scoped", "full"]).describe("diff = `process --diff` for a PR or recent change; scoped = a narrowed target or file set; full = whole repo."),
  budget_usd: z.number().min(1).max(100_000).describe("The most the user has approved to spend on `process`, in US dollars. Becomes `--max-cost-usd`."),
});
export type ScanGateInput = z.infer<typeof scanGateInput>;

export const RECOMMENDATIONS = ["process now", "narrow scope first", "enrich INFO.md first", "stop: not authorized", "stop: nothing to process"] as const;

export const scanGateOutput = z.object({
  recommendation: z.enum(RECOMMENDATIONS),
  proceed_after_approval: z.boolean(),
  status_block: z.string().nullable(),
  reasons: z.array(z.string()),
  reference_cost_usd: z.object({ low: z.number(), high: z.number(), basis: z.string(), source: z.string() }).nullable(),
  cap_note: z.string().nullable(),
  commands: z.array(z.string()),
  standard: z.string(),
});
export type ScanGateOutput = z.infer<typeof scanGateOutput>;

const money = (n: number) => Math.round(n * 100) / 100;

export function scanGate(input: ScanGateInput): ScanGateOutput {
  const i = scanGateInput.parse(input);
  const reasons: string[] = [];
  let recommendation: (typeof RECOMMENDATIONS)[number];

  if (!i.authorized) {
    recommendation = "stop: not authorized";
    reasons.push("Rule 1: work only on code the user controls or is authorized to assess. Get written authorization and confirm scope first.");
  } else if (i.candidates === 0) {
    recommendation = "stop: nothing to process";
    reasons.push("The scan found 0 candidates. If that is unexpected, check `target` in `data/<project>/project.json` (`..` is the repo root).");
  } else if (i.mode === "full" && i.candidates > 200) {
    recommendation = "narrow scope first";
    reasons.push(`${i.candidates} candidates on a whole-repo run. The skill suggests scoping \`process\` above 200: use \`process --diff\` for a change, or narrow \`target\` to the surface in question.`);
  } else if (!i.info_md_ready) {
    recommendation = "enrich INFO.md first";
    reasons.push("INFO.md is not ready. A tight 50-100 line INFO.md (assets, auth shape, threat model, patterns, known false positives) is what keeps `process` on target.");
  } else {
    recommendation = "process now";
    reasons.push("Authorized, scoped, INFO.md ready. Run `process` only after the user approves this block and the cap.");
  }

  const proceed = recommendation === "process now";
  const low = money((i.candidates / 100) * 25);
  const high = money((i.candidates / 100) * 60);
  const reference_cost_usd =
    i.candidates > 0
      ? {
          low,
          high,
          basis: "Upstream FAQ reference for Claude Opus at --concurrency 5 --batch-size 5: about $25-60 per 100 files, swinging 2-3x with file complexity. Other models, routes and subscriptions differ; this is not a quote.",
          source: FAQ_URL,
        }
      : null;
  const fileCap = Math.max(1, Math.floor(i.budget_usd / 0.6));
  const cap_note =
    reference_cost_usd && high > i.budget_usd
      ? `The reference high ($${high}) is above the $${i.budget_usd} budget. The setup cost cap stops at a resumable checkpoint (re-run the same command to continue); calibrate with --limit 50 first. --limit ${fileCap} keeps a direct run to about ${fileCap} files ($0.60 per file, the FAQ reference high).`
      : null;

  /* deepsec 2.3.16: --max-cost-usd / --max-duration exist on `init` and `setup` only; `process` and
     `revalidate` reject them ("unknown option") and are bounded by files with --limit. */
  const commands: string[] = [];
  if (proceed) {
    commands.push("cd .deepsec");
    commands.push("pnpm deepsec process --limit 50   # optional calibration run, about $12.50-30 at the FAQ reference");
    if (i.mode === "diff") {
      commands.push(`pnpm deepsec process --diff origin/main --limit ${fileCap}   # or --diff-working for uncommitted changes`);
    } else {
      commands.push(`pnpm deepsec setup --through process --max-cost-usd ${i.budget_usd} --max-duration 2h`);
      commands.push(`# or bound a direct run by files: pnpm deepsec process --limit ${fileCap}`);
    }
  }

  const status_block = recommendation.startsWith("stop")
    ? null
    : [
        "deepsec scan complete.",
        `Candidates: ${i.candidates}`,
        `Scope: ${i.scope}`,
        "Cost note: process is the paid AI step.",
        `Recommendation: ${recommendation}`,
        "Need approval before running process.",
      ].join("\n");

  return {
    recommendation,
    proceed_after_approval: proceed,
    status_block,
    reasons,
    reference_cost_usd,
    cap_note,
    commands,
    standard: `${SITE}/standard.md#scan-gate`,
  };
}

/* ---------- finding packet (standard #finding-packet) ---------- */

const text = (max: number, what: string) => z.string().trim().min(1).max(max).describe(what);

export const SEVERITIES = ["CRITICAL", "HIGH", "HIGH_BUG", "MEDIUM", "BUG", "LOW"] as const;

export const findingInput = z.strictObject({
  title: text(160, "Short finding title."),
  severity: z.enum(SEVERITIES).describe("deepsec's fixed severity tier, verbatim: CRITICAL, HIGH, HIGH_BUG, MEDIUM, BUG, or LOW (deepsec 2.3.16 export/metrics; below BUG)."),
  confidence: z.enum(["high", "medium", "low"]).describe("high = report as a finding; medium = report with its basis for doubt; low = speculative appendix only (Rule 5)."),
  verified_in_scope: z.boolean().describe("True if the finding was safely verified inside the authorized scope. False marks it needs-authorized-validation (Rule 5)."),
  affected_asset: text(240, "What is affected: route, file, service, data class."),
  trust_boundary: text(240, "The trust boundary crossed."),
  impact: text(600, "Business or security impact."),
  defensive_evidence: text(1200, "Non-weaponized evidence: file paths, data flow, missing control. No payloads, bypass recipes or exfiltration steps (Rule 3)."),
  fix: text(600, "Focused remediation."),
  verify: text(400, "A safe verification step."),
  basis_for_doubt: z.string().trim().max(400).optional().describe("Required when confidence is medium: why it might not be real."),
  control_mapping: z.string().trim().max(240).optional().describe("ASVS / WSTG / CWE / CVSS, only if it clarifies (Rule 4)."),
  supply_chain: z.enum(["none", "dependency", "CI", "artifact", "release gate"]).default("none"),
  residual_risk: z.string().trim().max(400).optional(),
  disclosure: z.enum(["internal", "coordinated disclosure", "advisory channel"]).default("internal"),
});
export type FindingInput = z.input<typeof findingInput>;

export const findingOutput = z.object({
  placement: z.enum(["report", "report with basis for doubt", "speculative appendix"]),
  status: z.enum(["verified", "needs-authorized-validation"]),
  packet: z.string(),
  extend_with: z.array(z.string()),
  notes: z.array(z.string()),
  standard: z.string(),
});
export type FindingOutput = z.infer<typeof findingOutput>;

export function findingPacket(input: FindingInput): FindingOutput {
  const f = findingInput.parse(input);
  const notes: string[] = [];
  const placement =
    f.confidence === "high" ? "report" : f.confidence === "medium" ? "report with basis for doubt" : "speculative appendix";
  if (f.confidence === "medium" && !f.basis_for_doubt) notes.push("Medium confidence: add basis_for_doubt before this goes in the report (Rule 5).");
  if (f.confidence === "low") notes.push("Low confidence: keep it out of the main report, in the speculative observations appendix (Rule 5).");
  const status = f.verified_in_scope ? "verified" : "needs-authorized-validation";
  if (!f.verified_in_scope) notes.push("Not verified in scope: report it as needs-authorized-validation. Silent omission is forbidden (Rule 5).");
  notes.push("Before reporting, run a disprove pass: look for the existing mitigation, the missing precondition, the test that would fail if it were real.");

  const extend_with: string[] = [];
  if (f.supply_chain !== "none") extend_with.push("Supply-chain lens: " + `${SITE}/standard.md#finding-packet`);
  if (f.severity === "CRITICAL" || f.severity === "HIGH") extend_with.push("Governance and shareholder lens: " + `${SITE}/standard.md#finding-packet`);

  const sev = f.severity + (f.confidence === "medium" && f.basis_for_doubt ? ` / medium (doubt: ${f.basis_for_doubt})` : ` / ${f.confidence}`);
  const packet = [
    `Finding: ${f.title}${status === "needs-authorized-validation" ? " [needs-authorized-validation]" : ""}`,
    `Severity / confidence: ${sev}`,
    `Affected asset: ${f.affected_asset}`,
    `Trust boundary: ${f.trust_boundary}`,
    `Impact: ${f.impact}`,
    `Defensive evidence: ${f.defensive_evidence}`,
    `Control mapping: ${f.control_mapping || "none needed"}`,
    `Supply-chain relevance: ${f.supply_chain}`,
    `Fix: ${f.fix}`,
    `Verify: ${f.verify}`,
    `Residual risk: ${f.residual_risk || "unknown"}`,
    `Disclosure sensitivity: ${f.disclosure}`,
  ].join("\n");

  return { placement, status, packet, extend_with, notes, standard: `${SITE}/standard.md#finding-packet` };
}

/* ---------- the five rules ---------- */

export const rulesInput = z.strictObject({});

export const RULES = [
  { n: 1, id: "authorization", title: "Authorization and scope", rule: "Work only on code the user controls or is authorized to assess. Confirm repo root, target path, and whether production systems are in scope." },
  { n: 2, id: "threat-sketch", title: "Threat-sketch first", rule: "Identify exposed interfaces, auth and trust boundaries, privileged operations, sensitive data, build and release surfaces, and likely attacker goals. Anchor every claim to evidence in the repo." },
  { n: 3, id: "defensive-evidence", title: "Defensive evidence only", rule: "Evidence may include file paths, data-flow summaries, missing controls and safe reproduction notes. Never exploit payloads, bypass recipes, credential theft, stealth, persistence or exfiltration steps." },
  { n: 4, id: "standards", title: "Standards as vocabulary, not ceremony", rule: "Cite OWASP, NIST, CISA, SLSA, CVSS and the rest only when they clarify risk, fix or evidence." },
  { n: 5, id: "honest-uncertainty", title: "Honest uncertainty", rule: "Mark what cannot be safely verified as needs-authorized-validation. Silent omission is forbidden. Low-confidence items go to a speculative appendix." },
] as const;

export const rulesOutput = z.object({
  standard: z.string(),
  version: z.string(),
  canary: z.string(),
  rules: z.array(z.object({ n: z.number().int(), id: z.string(), title: z.string(), rule: z.string(), url: z.string() })),
  templates: z.array(z.object({ name: z.string(), url: z.string() })),
});
export type RulesOutput = z.infer<typeof rulesOutput>;

export function opsecRules(): RulesOutput {
  return {
    standard: "Defensive OpSec Operating Standard",
    version: STANDARD_VERSION,
    canary: "Applying Defensive OpSec Operating Standard v1.0. 5 rules, scan-gate active, defensive-evidence only.",
    rules: RULES.map((r) => ({ ...r, url: `${SITE}/standard.md#${r.id}` })),
    templates: [
      { name: "Finding packet", url: `${SITE}/standard.md#finding-packet` },
      { name: "INFO.md rubric", url: `${SITE}/standard.md#info-rubric` },
      { name: "Scan gate", url: `${SITE}/standard.md#scan-gate` },
      { name: "Run closeout", url: `${SITE}/standard.md#closeout` },
    ],
  };
}

/* ---------- tool catalog shared by both surfaces ---------- */

export const TOOL_TEXT = {
  scan_gate: {
    title: "deepsec scan gate",
    description:
      "Apply the deepsec-opsec scan gate after a free `deepsec scan` and before the paid `process` step. Give the candidate count, scope, authorization, INFO.md readiness, mode and the approved budget. " +
      "Returns the verbatim status block to show the user, a recommendation (process now, narrow scope, enrich INFO.md, or stop), a reference cost range from the upstream FAQ, and capped commands. " +
      "It never runs anything and the user must still approve. Deterministic, read-only, nothing stored.",
  },
  finding_packet: {
    title: "deepsec-opsec finding packet",
    description:
      "Format one deepsec finding as the standard's 12-field finding packet, using deepsec's severity tiers verbatim. Applies Rule 5: medium confidence needs a basis for doubt, low confidence goes to the speculative appendix, unverified findings are tagged needs-authorized-validation. " +
      "Evidence must be defensive only: no payloads or bypass recipes. Deterministic, read-only, nothing stored.",
  },
  opsec_rules: {
    title: "Defensive OpSec rules",
    description: "List the five rules and four templates of the Defensive OpSec Operating Standard with deep links. Deterministic, read-only, no input.",
  },
} as const;
