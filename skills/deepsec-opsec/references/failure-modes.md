# Failure modes the five rules respond to

Adversarial behaviours observed when an agent runs `deepsec` *without* this
skill. Each rule above exists because the corresponding failure mode is
common and consequential.

1. **Run-without-authorization.** Agent invokes `process` against whatever
   repo the user opens, including third-party code or production targets,
   without confirming scope. → Rule 1.
2. **Threat-sketch theatre.** Agent emits a generic "API surface, auth,
   data flow" boilerplate that doesn't reference any file, route, or
   config in the repo. Reads as a checklist; conveys no signal. → Rule 2.
3. **Exploit-narrative findings.** Agent writes findings as attack stories
   ("an attacker could send a crafted payload to…"), producing material
   that AppSec cannot ship to the dev team without rewriting. → Rule 3.
4. **Standards padding.** Agent name-drops OWASP / NIST / SLSA in every
   finding without those references actually clarifying the risk, the
   fix, or the evidence. Looks rigorous; isn't. → Rule 4.
5. **Silent omission of unverified findings.** Agent drops findings it
   cannot cleanly verify, on the assumption that uncertainty looks weak.
   The user never learns the finding existed. → Rule 5.
6. **Wall-of-findings.** Agent reports every regex match as a finding.
   Reviewer attention is exhausted by page 3; real issues drown in noise.
   → Rule 5 confidence floor.
7. **Activation absorption.** Host project's `CLAUDE.md` (or `AGENTS.md`) says "be terse,
   no preamble". Agent silently swallows the activation canary and the
   user has no signal whether the skill loaded. → Activation precedence
   + canary (`## Activation precedence` section).
8. **Stale-citation rot.** Agent cites a URL from training-data memory
   that 404'd six months ago, lending false weight to a finding. →
   Reference Discipline (step 5b, triangulate via web-search MCP).

If you see any of these in your run output, the skill is not active or
the host environment is overriding it. Surface the conflict to the user
per the activation-precedence rules. Do not silently proceed.
