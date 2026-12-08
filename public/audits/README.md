# Audits

Recurring artefact stream. Every audit run produced under the **Reference Discipline** (`/methodology`) lands here as a dated, citable log.

Audits are not findings. They are *verification of references and corpora*. The trail that lets a third party reproduce the work without taking the author's word for it.

## Index

| Date | Audit | Result |
|---|---|---|
| 2026-05-07 | [Standards spine verification](./2026-05-07-standards-spine-verification.md) | 17 verified; 2 stale URLs replaced; 1 anti-bot 403 (manual); 2 deferred |
| 2026-05-07 | [Stablecoin specimen v1.1 cross-reference](./2026-05-07-stablecoin-cross-reference.md) | 8/8 confirmed; 5 enrichments |
| 2026-05-08 | [`references.json` schema validation](./2026-05-08-references-schema-validation.md) | All 99 entries pass `references.schema.json` (JSON Schema 2020-12) under ajv with ajv-formats |

## Format

Each audit log records:
- **Subject:** the artefact being audited
- **Discipline:** which rule of the standard applies
- **Method:** Exa queries, HEAD checks, or other primitive used
- **Result:** confirmed / contradicted / surfaced enrichments
- **Reproduce:** exact queries / commands a third party can re-run

Logs are immutable once filed. Re-audits get a new dated file.
