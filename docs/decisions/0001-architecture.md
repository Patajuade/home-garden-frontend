---
status: accepted
date: 2026-12-23
---

# A server in front of the API, and three layers in each feature

## Context and Problem Statement

The app is the interface of an existing API, which can't be changed. Tests showed three problems with this API:

- A browser can't call it directly, because it sends no CORS headers.
- A request takes from 0.2 to 2 seconds, and about one in ten fails at random.
- Logging in gives a token that works for 24 hours, and nothing can cancel it.

How should the app be built, so that the session is safe, people hardly notice these problems, and the code is easy to change?

## Decision Drivers

1. **Safe.** The JavaScript of the page must never see the token.
2. **Fast, in spite of the API.** Data that is already loaded must show at once.
3. **Easy to change.** Each part of the code has one job. But the app is small, so it has to stay simple.

## Considered Options

1. A Next.js server in front of the API. The browser loads the data and keeps it.
2. The same server, but it loads the data itself before it sends each page.
3. A single-page app made with Vite, and a small server of my own in front of the API.

## Decision Outcome

Chosen option: 1, because the JavaScript of the page never sees the token, and data that is already loaded shows at once.

Option 2 was rejected, because people would wait for the API more often. Next.js can keep the data of a page for a while, but after that, the page waits for the API again. In the browser, the old data stays on screen while the new data loads, and a failed read is tried again. Option 3 was rejected, because I would have to write and secure this server myself.

### Three parts

```mermaid
flowchart LR
  browser["Browser<br>screens and loaded data"] -- "session cookie" --> server["Next.js server<br>pages and app/api"]
  server -- "token" --> api["API"]
```

- **The browser** shows the screens. It only talks to the Next.js server. It keeps the data it has loaded, and tries again when a read fails.
- **The Next.js server** checks that there is a session, then sends the page without waiting for the API. The structure of each page is prepared once, during the build. The server takes the token from an `httpOnly` cookie and adds it to each call. It refuses a change that comes from another site.
- **The API** has the last word. It checks the token of every request, and it can refuse what the app has accepted.

### Three layers

The code is grouped by feature: `auth`, `gardens` and `plants`. In each feature, the layers have their own folder:

| Folder       | Layer                                                          | What it depends on                     |
| ------------ | -------------------------------------------------------------- | -------------------------------------- |
| `components` | Interface: the forms and the lists                             | React                                  |
| `rules`      | Business: the area left in a garden, the values a form accepts | Zod, but neither React nor the network |
| `api`        | Calls to the Next.js server, one file for each action          | TanStack Query, which keeps the data   |

```text
src/
  app/            the pages, each one with its screen in _components
    api/          the addresses that the browser calls
  components/     the shared pieces: Button, Field, Dialog…
  features/
    auth/
    gardens/
    plants/
      api/
      components/
      rules/
  lib/            the shared tools: sending requests, the session cookie, calling the API, the routes
  types/          the types generated from the OpenAPI document
```

For example, this is what happens when someone adds a plant:

1. The form, in `components`, takes what they type.
2. `rules` checks that the plant fits in the garden.
3. `api` sends it to the Next.js server.
4. The server adds the token and calls the API.
5. If it worked, the list loads again. If it failed, the form stays open, with everything they typed and a message.

### Rules for the code

- A feature never imports another one. When a screen needs two of them, the screen puts them together.
- Imports only go one way: `app` uses `features`, which use `components`, `lib` and `types`.
- Each file is imported directly, with the `@/` alias. No index file exports a whole folder.
- A component describes what to show in each state: loading, failed, empty or ready.

### Consequences

- Good, because a script injected in the page can't steal the token. It could still send requests while the page is open.
- Good, because the business rules are tested without React or the network.
- Good, because most changes about plants stay in `features/plants`.
- Bad, because a Node.js server has to run, and each request makes one more stop.
- Bad, because the first page shows its data a little later than a page filled by the server.
- Bad, because the app is small: some folders only hold a few files.

### Confirmation

- The build fails if the code of the browser imports a file made for the server (`import "server-only"`).
- ESLint refuses an import between two features, or in the wrong direction.
- Jest tests the rules. Playwright follows the main journeys in a real browser, with a fake API that fails on demand.

## More Information

The [README](../../README.md) explains the choice of each tool.

The folders follow the [project structure of Bulletproof React](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md). The `rules` folder is an addition: the area rule is the most important logic of the app, so it has its own place and its own tests.

Three other ways to organise the code were rejected:

- **One folder for each layer, for the whole app.** A change about plants would touch several folders.
- **Index files that export a whole folder.** In a trial app, the page of a garden downloaded 192 kB of JavaScript instead of 148, because the index also pulled in the plant form, which that page didn't show.
- **A monorepo.** It shares code between several apps, and there is only one.
