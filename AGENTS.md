# Rules for AI agents

Read [the architecture decision](docs/decisions/0001-architecture.md) before changing the structure. The [README](README.md) gives the reason behind each tool.

## Check your work

Run these commands before saying that a change is finished, and show their result:

- `npx prettier . --check`
- `npm run lint`
- `npm test`
- `npm run test:e2e`

## Rules

- Follow the official documentation, not your memory. Say where each recommendation comes from.
- Do only what the issue asks: no extra package, no extra option.
- When you give a measurement, say how to repeat it.
- Put the business rules in `src/features/<name>/rules`, each with its Jest test.
- Import each file directly with `@/`. Don't create index files.
- Next.js keeps the last pages hidden. When people leave a form, reset it to what is saved ([decision 15](README.md#15-cache-components)).
- Don't edit `src/types/api.ts` by hand: `npm run types` writes it.
- Write everything in simple English, code and docs.
- Don't write ternaries in JSX, except to choose styles. Put the value in a variable first.
- Don't write comments in the code: the README gives the reasons. The only exception is one line that says why, where the code would surprise a reader.
- Don't commit, push or open a pull request: I do it myself.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
