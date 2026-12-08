# Vercel pre-ship mode

Preferred release gate for apps deployed on Vercel.

When the repo is actually deployed on Vercel, the cleanest release gate is:

```bash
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
  whole repository.

If the gate passes and the user wants deployment through Vercel CLI, prefer
deploying the already-built output:

```bash
vercel deploy --prebuilt
```

Do not describe this as proof of zero vulnerabilities. It is a disciplined
gate against net-new validated findings on the change you are about to ship.

