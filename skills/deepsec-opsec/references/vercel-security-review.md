# Working alongside Vercel Security Review

Vercel launched Security Review in public beta on 2026-11-02 ([announcement](https://vercel.com/blog/vercel-security-review)). It is part of Vercel Agent, reviews the diff of every push to connected GitHub repositories, and posts findings to the Security dashboard, pull-request checks, and the CLI. It added repositories without a linked project on 2026-11-13 ([changelog](https://vercel.com/changelog/vercel-security-review-no-longer-requires-a-linked-vercel-project)) and whole-codebase Deep Scans on 2026-12-01 ([changelog](https://vercel.com/changelog/vercel-security-deep-scans)).

It is a separate product from deepsec. It is for Pro and Enterprise teams and is billed at the Vercel Agent rate (model tokens plus $0.25 per million tokens, per the announcement). Treat it like `process`: paid, so the user approves it.

## How this skill fits with it

- **Same gate, different tool.** A Deep Scan is prepared first, which plans partitions and estimates cost; nothing is billed until it starts. Show that estimate to the user the way you show the scan-gate block, and wait for approval.
- **Pull findings into the finding packet.** `vercel security vulnerabilities` lists findings for your own coding agent (the dashboard can also copy them as Markdown or JSON). Run each through the disprove pass and the finding packet before reporting, exactly like deepsec findings. Use deepsec's severity strings when the report mixes both sources, and say which tool found each one.
- **Policies and INFO.md say the same thing.** Security Review applies plain-language team policies (`vercel security policy`). The "Project-specific patterns to flag" and "Known false-positives" sections of `INFO.md` are the natural source for them; keep the two in step.
- **Don't double-pay.** If Security Review already covers every push, prefer `process --diff` for a second opinion only on high-risk changes (auth, payments, webhooks), not on every push.
- **Never** click "Fix with Vercel Agent" or start a Deep Scan for the user without their explicit approval: both are billed.
