<div align="center">

<img src="packages/web/public/favicon.svg" alt="Mission Control" width="84" height="84" />

# MISSION CONTROL

### One pane of glass for your PRs, reviews, and tickets.

Aggregates **GitHub** and **Linear** into a single, fast dashboard so you can see what needs your attention without tab-hopping.

<br />

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Fastify](https://img.shields.io/badge/Fastify-5-000000?style=for-the-badge&logo=fastify&logoColor=white)](https://fastify.dev)
[![pnpm](https://img.shields.io/badge/pnpm-workspace-F69220?style=for-the-badge&logo=pnpm&logoColor=white)](https://pnpm.io)
[![Turborepo](https://img.shields.io/badge/Turborepo-monorepo-EF4444?style=for-the-badge&logo=turborepo&logoColor=white)](https://turbo.build)

</div>

---

<div align="center">

<img src="docs/dashboard-dark.png" alt="Mission Control dashboard — dark theme" width="100%" />

<sub><em>Do now, your PRs, reviews and tickets ready to test — at a glance.</em></sub>

</div>

---

## What it does

> Stop bouncing between five tabs to figure out what to work on next.

- **Do now** — one ranked strip of what needs you: PRs to fix (failing CI, merge conflict, changes requested), PRs to review, approved PRs to merge, and one ticket to pick up for testing. Shows the top four; expand for the rest.
- **Count chips** — fix / review / merge / test totals in the header. Click one to jump to its panel.
- **Focus mode** — press <kbd>F</kbd> to work through Do now one item at a time, with a "cleared today" progress bar.
- **Live PR updates** — the server watches your PRs and pushes a chip when CI passes or fails, a review lands, a conflict appears, or someone asks you for a review.
- **Now working on** — your active Linear ticket, always in view.
- **Pull requests** — your open PRs grouped into needs changes, ready to merge, awaiting review and drafts, each with a CI → Review → Merge pipeline, diff size and age.
- **Reviews** — PRs waiting on *you*, and your own tickets sitting in code review.
- **Ready to test** — unassigned tickets in testing that you didn't build or review, filterable by Linear release, with time spent in testing. Tickets labelled `No QA` are hidden.
- **Suggest next ticket** — the top three unassigned, unstarted tickets in the active cycle, by priority; dismiss anything out of scope to reveal the next.
- **Light & dark** — dark by default; your choice is remembered.

### Keyboard

| Key | Where | Action |
| --- | --- | --- |
| <kbd>F</kbd> | Board | Open focus mode |
| <kbd>Enter</kbd> | Focus mode | Open the current item |
| <kbd>J</kbd> | Focus mode | Skip to the next item |
| <kbd>D</kbd> | Focus mode | Mark done for today |
| <kbd>Esc</kbd> | Focus mode | Back to the board |

### How fresh is the data

- The board refetches every 3 minutes while the tab is visible, and when you return to it after more than a minute away.
- The server polls GitHub every 2 minutes and streams PR changes to the browser over server-sent events.
- The refresh button in the header reloads everything on demand and flags data older than 20 minutes.

<table>
  <tr>
    <td width="50%"><img src="docs/focus-mode.png" alt="Focus mode" /></td>
    <td width="50%"><img src="docs/suggestions.png" alt="Suggest next ticket panel" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Focus mode</b> — one Do now item at a time</sub></td>
    <td align="center"><sub><b>“Suggest next ticket”</b> — ranked pickup candidates</sub></td>
  </tr>
</table>

<div align="center">

<img src="docs/dashboard-light.png" alt="Mission Control dashboard — light theme" width="100%" />

<sub><em>Light theme — same data, brighter room.</em></sub>

</div>

## Architecture

```
┌─────────────┐ HTTP  ┌──────────────────┐      ┌──────────────┐
│  packages/  │──────▶│   packages/      │ API  │   GitHub     │
│    web      │       │    server        │─────▶│              │
│ React 19 UI │◀──────│ Fastify + watcher│◀─────│   Linear     │
└─────────────┘  SSE  └──────────────────┘      └──────────────┘
        ▲                     │
        └── packages/shared ──┘   (wire types + watched repos)
```

| Package | Stack | Role |
| --- | --- | --- |
| `packages/web` | React 19 · Vite 8 · Tailwind v4 · Zustand | The dashboard UI |
| `packages/server` | Fastify 5 | Proxies and normalizes GitHub / Linear, and runs the PR watcher |
| `packages/shared` | TypeScript | Wire types and the list of watched repos |

There is no database. The server keeps PR state in memory, and the browser keeps the theme and today's "done" list in `localStorage`.

### API

| Endpoint | Returns |
| --- | --- |
| `GET /api/integrations/github/pulls?repo=owner/name` | Your open PRs in a repo, with CI, review and merge state |
| `GET /api/integrations/github/review-requested` | Open PRs where your review is requested |
| `GET /api/integrations/linear/my-issues` | Your open Linear issues |
| `GET /api/integrations/linear/unassigned-testing` | Testing tickets you can pick up |
| `GET /api/integrations/linear/cycle-pickup-candidates` | Tickets for "Suggest next ticket" |
| `GET /api/events` | Server-sent stream of PR alerts |
| `POST /api/events/refresh` | Polls GitHub now and returns recent alerts |
| `GET /api/health` | Health check |

## Quick start

```bash
git clone https://github.com/KarolinaZielonka/mission-control.git
cd mission-control
cp .env.example .env          # fill in the values (see below)
pnpm install
pnpm dev
```

> Web → **http://localhost:5173**  ·  Server → **http://localhost:4000**

### Prerequisites

- **Node.js 20+** (see `.nvmrc`)
- **pnpm 10+** — pinned via the `packageManager` field and auto-installed by [corepack](https://nodejs.org/api/corepack.html) (`corepack enable`); no global install needed
- A GitHub token and a Linear API key (see below)

## Environment variables

Server vars live in a single `.env` at the repo root. See `.env.example`.

| Variable | How to get it |
| --- | --- |
| `GITHUB_PERSONAL_ACCESS_TOKEN` | Create at https://github.com/settings/tokens. A classic token needs the `repo` and `read:user` scopes. A fine-grained token also works: it can't read check runs, so CI state falls back to Actions workflow runs. |
| `LINEAR_API_KEY` | Personal API key from https://linear.app/settings/api |
| `PORT` | Server port (defaults to `4000`) |

If a token is missing, that integration returns empty lists instead of failing, and the PR watcher stays off without a GitHub token.

The web app reads one optional variable, `VITE_API_URL`, from `packages/web/.env` or the shell. It defaults to `http://localhost:4000` in dev and is required for a production build.

## Configuration

What the board watches is set in code, not in `.env`:

| What | Where |
| --- | --- |
| Repos to watch for your PRs | `WATCHED_REPOS` in `packages/shared/src/github.ts` |
| Linear teams for "Suggest next ticket" | `PICKUP_TEAMS` in `packages/server/src/integrations/linear.ts` |
| Team keys hidden from "Ready to test" | `TESTING_EXCLUDED_PROJECTS` in `packages/server/src/routes/integrations/linear.ts` |
| Labels shown as the ticket type | `TYPE_LABELS` in the same file |

## Scripts

Run these from the **repo root** (not from inside `packages/` or a sub-package).

| Command | What it does |
| --- | --- |
| `pnpm dev` | Run web + server together (turbo) |
| `pnpm dev:web` | Web only |
| `pnpm dev:server` | Server only |
| `pnpm build` | Build all packages |

## Troubleshooting

- **`PLATFORM_DIR: (not set)`** in server logs — harmless; nothing reads that variable any more.
- **Empty panels with no error** — the matching token is missing from `.env`; set it and restart the server.
- **No PRs listed** — check that the repo is in `WATCHED_REPOS` and that your token can read it.
- **CORS errors in browser** — the server listens on `127.0.0.1` and only allows `localhost` / `127.0.0.1` origins; make sure the web app is on one of those.
- **Stale `node_modules`** — delete `node_modules` and re-run `pnpm install`. Keep `pnpm-lock.yaml`; deleting it forces a full re-resolve that the supply-chain age gate (below) can block.
- **A new dependency is rejected as too recent** (`ERR_PNPM_NO_MATURE_MATCHING_VERSION`) — that's the `minimumReleaseAge` guard refusing a version published within the last 3 days (see [Supply-chain security](#supply-chain-security)). Wait it out, or add the package to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`.

## Supply-chain security

Dependency installs are hardened per [pnpm's supply-chain guidance](https://pnpm.io/supply-chain-security), configured in `pnpm-workspace.yaml`:

- **Pinned lockfile** — `pnpm-lock.yaml` is committed; use `pnpm install --frozen-lockfile` in CI.
- **`minimumReleaseAge: 4320`** — refuses package versions published less than 3 days ago, so a freshly compromised release can't be pulled in immediately.
- **`onlyBuiltDependencies`** — pnpm blocks dependency lifecycle/build scripts by default; only packages on this allowlist may run them (currently empty — no dependency needs one). If a future dep needs a build script, pnpm prints an "Ignored build scripts" warning naming it; add it there.

<div align="center">
<br />
<sub>Built for humans who'd rather ship than tab-hop.</sub>
</div>
