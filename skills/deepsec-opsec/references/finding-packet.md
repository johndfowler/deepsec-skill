# Finding packet, lenses, and run closeout

Use this finding packet template when summarizing each confirmed issue:

```text
Finding: <title>
Severity / confidence: <severity> / <confidence>
Affected asset: <asset>
Trust boundary: <boundary>
Impact: <business/security impact>
Defensive evidence: <non-weaponized verification>
Control mapping: <ASVS/WSTG/CWE/CVSS if useful>
Supply-chain relevance: <none | dependency | CI | artifact | release gate>
Fix: <focused remediation>
Verify: <safe verification step>
Residual risk: <after fix or unknown>
Disclosure sensitivity: <internal | coordinated disclosure | advisory channel>
```

### Supply-chain lens

When a finding touches dependencies, CI, package publishing, build
scripts, secrets, artifact integrity, deployment promotion, or release
gates, extend the packet with:

- Affected build/release stage (dependency, CI workflow, publish step,
  deploy gate).
- SBOM / VEX considerations (CISA SBOM, CycloneDX, SPDX).
- Provenance and signing posture (SLSA level, Sigstore, in-toto).
- OpenSSF Scorecard signal if relevant (branch protection, pinned actions,
  token permissions).
- Whether the fix needs a release-gate change, not just a code change.

### Governance and shareholder lens

When a finding affects customer data, revenue, service availability, or
regulatory exposure, add:

- Materiality cues: scope of affected users, data classes, downtime risk,
  contractual or regulatory exposure (e.g. SEC cyber-disclosure concerns,
  privacy regimes the user is subject to).
- Operational blast radius: who must be paged, which runbooks apply, which
  customer-facing surfaces are touched.
- Uncertainty: explicitly call out what is verified vs. what still needs
  authorized validation, so non-engineers do not over-read confidence.

Keep this lens factual and conservative. Do not give legal advice or final
materiality determinations; surface the inputs that humans need to make
those calls.

### Run closeout

After remediation and revalidation, summarize the run with this template
so the user has a clean handoff artifact:

```text
Run summary:
- Scope assessed:
- Candidates processed:
- Findings confirmed:
- False positives:
- Fixes made:
- Revalidation:
- Residual risks:
- Follow-up gates:
```
