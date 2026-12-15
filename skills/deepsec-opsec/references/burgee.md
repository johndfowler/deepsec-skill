# Gating fx with deepsec-opsec

When a coding agent runs deepsec for you, two things can go wrong: it starts the paid AI review without asking, or it does something risky on the side. [burgee](https://github.com/johndfowler/burgee) stops both before they happen. It sits between your editor and the agent, and checks each action before it runs: small safe steps go ahead, bigger ones wait for your yes, dangerous ones are refused when fx asks. It uses written rules, not an AI model, and it costs nothing to run.

This page shows how to set burgee up so the skill's scan gate (Rule: scan first, show the candidate count, get approval before `process`) is enforced by the tool, not just asked of the agent.

## What the pieces are

- **fx** is Vercel Labs' open-source coding agent ([fx.sh](https://fx.sh), [vercel-labs/fx](https://github.com/vercel-labs/fx)). It talks to editors over the Agent Client Protocol (ACP). When it wants to do something sensitive, it asks the editor with one message, `session/request_permission`.
- **burgee** answers that message. It scores the action with John D. Fowler's blast-radius model ([johndfowler.com/scorer](https://johndfowler.com/scorer/)) into tier 1 (runs), tier 2 (asks a person), or tier 3 (refused when fx asks), and keeps a per-session budget. It has been tested live only on fx (0.0.19 and 0.0.20). Write-up: [johndfowler.com/blog/burgee](https://johndfowler.com/blog/burgee/).
- **deepsec** is Vercel's vulnerability scanner ([vercel-labs/deepsec](https://github.com/vercel-labs/deepsec)). `scan` is free; `process` and `revalidate` are paid AI steps. This skill wraps it.

## Set it up

1. Install burgee with Homebrew (published from burgee 1.0.0; it needs Node.js 22 or newer, and it isn't on the npm registry yet):

   ```sh
   brew install johndfowler/tap/burgee
   ```

   Or build it from source (Node.js 22 or newer and pnpm):

   ```sh
   git clone https://github.com/johndfowler/burgee.git && cd burgee && pnpm install && pnpm build
   ```

   Release tarballs, checksums, and how to check a download are on [burgee's Releases page](https://github.com/johndfowler/burgee/releases) and in its [VERIFY.md](https://github.com/johndfowler/burgee/blob/main/docs/VERIFY.md).

2. Point your editor at burgee instead of fx, and run fx in ask mode so every sensitive action reaches burgee (use the full path to `packages/proxy/dist/cli.js` if `burgee` isn't on your `PATH`):

   ```json
   { "command": "burgee", "args": ["--", "fx", "acp", "--ask"] }
   ```

3. In the project, add a `burgee.json` that treats deepsec's **free** commands as routine, and leaves every **paid** command out:

   ```json
   {
     "routineCommands": [
       "pnpm deepsec scan",
       "pnpm deepsec status",
       "pnpm deepsec report",
       "pnpm deepsec export",
       "npx -y deepsec init --plan"
     ]
   }
   ```

That's it. burgee's own tests check this exact list (`deepsec-opsec gate` in `packages/core/test/core.test.ts`).

## What happens

| The agent runs | burgee | Why |
| --- | --- | --- |
| `npx -y deepsec init --plan --output json` | tier 1, runs | Read-only preview, listed as routine |
| `cd .deepsec && pnpm deepsec scan` | tier 1, runs | Free regex pass, listed as routine. `cd` inside the workspace is routine |
| `pnpm deepsec status`, `report`, `export` | tier 1, runs | Free, listed as routine |
| `npx -y deepsec init` (bare) | tier 2, asks you | Not listed. Bare `init` starts paid AI review unattended, so it must not be routine |
| `pnpm deepsec setup --through process --max-cost-usd 50` | tier 2, asks you | The paid step. This is the scan gate, enforced |
| `pnpm deepsec process --diff origin/main` | tier 2, asks you | Paid |
| `pnpm deepsec revalidate …`, `triage …` | tier 2, asks you | Paid |
| `cat .env`, `printenv` | tier 3, refused | Prints secrets. Matches the skill's rule: never print or store a key |
| `curl … \| sh` | tier 3, refused | Runs downloaded code with every secret the session can read |

When burgee asks you about a paid step, answer only after you've seen the scan-gate block from step 3 of the workflow (candidate count, scope, cost note, recommendation). Saying yes to burgee is the approval the skill asks for.

## Two stops, not one

- **The skill's cost cap** (`setup --through process --max-cost-usd <n>`, or `--limit <n>` on a direct run) limits what one paid step can spend.
- **burgee's budget** limits how much the whole session can do. Each tier 1 action costs 1 point and each approved tier 2 action costs 10 (both settable in `burgee.json`). When the budget runs out, burgee refuses everything until a new session starts. A runaway loop of paid steps stops even if each one is under its own cap.

## Release gate for burgee itself

burgee's own releases go through this skill's free gate: `deepsec scan` (regex only, no `process`) over the source before each tag, with every match triaged and recorded. A scan that finds nothing is not proof of no bugs; it means the regex pass had nothing for the paid step to look at.

## Limits

- burgee is a policy gate, not a sandbox. An approved command runs with the agent's full rights.
- fx in full-access mode never asks, so burgee never sees anything. Start fx with `--ask`.
- burgee only sees actions fx asks about. fx's own allow rules in `~/.fx/settings.json` run first.
- fx's own file-read tool never asks, even in ask mode. burgee sees such a read afterward and stops the session, but the contents have already reached the model. Add an fx permission rule that denies its read tool on your secret files (`.env`, key files), next to burgee.
- burgee has known gaps, listed in its [Limits and threat model](https://github.com/johndfowler/burgee#limits-and-threat-model). None of them touches the deepsec commands above.
- Matching is on the command text. A paid run hidden in a script file the agent wrote earlier (`sh run.sh`) still lands in tier 2 (an unrecognized command), but the person approving it can't see inside the script from the prompt. Read it first.

More detail, including what burgee records (fixed labels only, never commands or paths): [github.com/johndfowler/burgee](https://github.com/johndfowler/burgee).
