# Vercel pre-ship mode

Preferred release gate for apps deployed on Vercel.

When the repo is actually deployed on Vercel, the cleanest release gate is:

```bash
vercel doctor --json                 # CLI, login, link and config checks; never prompts
vercel pull --yes --environment=preview
vercel build --yes
cd .deepsec && pnpm deepsec process --diff origin/main
```

For production-like rehearsal:

```bash
vercel pull --yes --environment=production
vercel build --prod --yes
cd .deepsec && pnpm deepsec process --diff origin/main
```

Why this mode exists:

- `vercel pull` makes the environment explicit instead of relying on mystery
  local state.
- `vercel build` proves the branch can produce the artifact you intend to
  ship.
- `process --diff` answers the release question without paying to re-audit the
  whole repository. The help text says direct mode exits `1` when it produces
  a finding, so CI can gate on it.

If the gate passes and the user wants deployment through Vercel CLI, prefer
deploying the already-built output:

```bash
vercel deploy --prebuilt
```

In CI, authenticate the Vercel CLI with an OIDC token exchange (Workload
Identity Federation) instead of a long-lived personal token where the team
has set an OIDC policy ([changelog, 2026-12-04](https://vercel.com/changelog/vercel-cli-supports-oidc-token-exchange)).
When unsure of a command, `vercel help search "<task>" --with-help --json`
finds it ([changelog, 2026-11-19](https://vercel.com/changelog/agents-can-now-find-vercel-cli-commands-by-describing-the-task)).

If the team also runs Vercel Security Review, see
[vercel-security-review.md](vercel-security-review.md) before adding a second
paid scanner to the same gate.

Do not describe this as proof of zero vulnerabilities. It is a disciplined
gate against net-new validated findings on the change you are about to ship.
