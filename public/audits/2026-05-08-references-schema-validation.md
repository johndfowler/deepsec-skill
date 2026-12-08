# Audit: `references.json` schema validation

- **Date:** 2026-05-08
- **Subject:** [`references.json`](../references.json) (99 entries) validated against [`references.schema.json`](../references.schema.json) (JSON Schema 2020-12)
- **Discipline:** Reference Discipline (`standard.md` `#reference-discipline`); machine-validatable schema introduced this round, fulfilling the methodology's "machine-readable" claim
- **Method:** [ajv-cli](https://github.com/ajv-validator/ajv-cli) v5 with [ajv-formats](https://github.com/ajv-validator/ajv-formats) draft-2020 mode
- **Result:** All 99 entries pass. 0 violations.

## Validation command

```bash
npx -y -p ajv-cli -p ajv-formats ajv validate \
  -s references.schema.json \
  -d references.json \
  --spec=draft2020 -c ajv-formats
```

Output:

```text
references.json valid
```

## Invariants asserted by the schema

The schema makes the following invariants machine-checkable. Each was previously documented only in methodology prose:

1. Every entry has all 8 required fields (`id`, `tier`, `region`, `url`, `title`, `verified_via`, `verified_on`, `archive_url`). No partial entries.
2. `id` is a hyphen-slug (lowercase alphanumerics, internal hyphens; no leading or trailing hyphens; 3–80 chars).
3. `tier` is an integer 1–5 (canon per ADR-0005). No "Tier 0" or "Tier 6" can be added without violating the schema.
4. `url` is a valid URI starting with `http://` or `https://`.
5. `verified_via` and `verified_on` are paired: both null or both non-null (per the `allOf` `if/then` clause). Half-verified entries are rejected — a date without a method is unaccountable; a method without a date is unaccountable.
6. `verified_on` (when set) is ISO 8601 `YYYY-MM-DD`.
7. No additional properties are accepted (`additionalProperties: false`). Schema drift is caught.

## Why this matters

Before this round, the methodology's claim "every entry traces to a verifiable trail" depended on author-discipline. The schema converts the claim into a mechanical check. Adopters who fork the standard and maintain their own `references.json` can now run `ajv validate` in CI and reject malformed entries before they merge.

The verified-via / verified-on pairing rule (invariant 5) catches the most common drift: a verified_on date set without specifying which tool produced the verification, or vice versa. Both cases were possible in v1.1.5; both are now schema-rejected in v1.1.6.

## Reproduce

Any third party can re-run the validation:

```bash
git clone https://github.com/johndfowler/deepsec-skill && cd deepsec-skill
npx -y -p ajv-cli -p ajv-formats ajv validate \
  -s references.schema.json \
  -d references.json \
  --spec=draft2020 -c ajv-formats
```

Or against a remote schema and remote data (CI-friendly):

```bash
npx -y -p ajv-cli -p ajv-formats ajv validate \
  -s https://www.deepsec-skill.dev/references.schema.json \
  -d https://www.deepsec-skill.dev/references.json \
  --spec=draft2020 -c ajv-formats
```

## Outcome

- `references.schema.json` published at the repo root and at <https://www.deepsec-skill.dev/references.schema.json> with `application/schema+json` Content-Type and CORS open.
- `methodology.md` schema section now points at the canonical machine schema; prose retained as human-readable companion.
- Audit log immutable per audits/README.md L23.
- Re-audit triggered when: (a) schema is bumped (additive only — back-compat preserved), (b) `references.json` adds a non-conforming entry, (c) third party reports a validation failure.

This audit closes the v1.1.6 round's "schema becomes canonical" milestone.
