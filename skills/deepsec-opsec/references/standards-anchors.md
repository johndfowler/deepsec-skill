# Standards anchors

Use these as vocabulary when they clarify risk, fix, or evidence, not as ceremony.

- OWASP Threat Modeling: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html
- OWASP ASVS: https://owasp.org/www-project-application-security-verification-standard/
- OWASP WSTG: https://owasp.org/www-project-web-security-testing-guide/
- NIST SSDF: https://csrc.nist.gov/pubs/sp/800/218/final (NIST SSDF SP 800-218)
- CISA SBOM: https://www.cisa.gov/sbom
- SLSA: https://slsa.dev/spec/v1.2/
- OpenSSF Scorecard: https://github.com/ossf/scorecard
- Sigstore: https://docs.sigstore.dev/
- FIRST CVSS: https://www.first.org/cvss/user-guide.html
- NIST AI RMF (AI 100-1) and Generative AI Profile (AI 600-1): https://www.nist.gov/itl/ai-risk-management-framework
- OWASP GenAI Security Project: https://genai.owasp.org/

## Reference triangulation (SKILL.md step 5b)

Before emitting any finding that cites a standards-spine reference or
external URL, resolve the citation via web-search MCP. Exa
(`web_search_exa`) preferred, equivalents accepted. Verify the page
still loads and matches the cited claim. If the URL 404s or the page
no longer supports the claim, surface a stale-reference warning per
Rule 5. Do not silently emit.

Budget: ≤ 2 triangulation queries per cited finding. Cost is bounded
by the existing scan-gate budget. Typically <$0.10 per finding for
web-search MCP calls. Use `references.json` ids
(<https://www.deepsec-skill.dev/references.json>) when the cite is
already in the unified index; only fan out to fresh search when the
existing entry is stale (`verified_on` > 90 days) or missing.
