# home-garden-frontend

Home assignment: a web interface to manage gardens and their plants, on top of an existing API.

## Getting started

You need [Node.js](https://nodejs.org/) 22.18 or later.

```sh
npm ci
npm run dev
```

Then open http://localhost:3001. The app doesn't call the API yet: this starts with the next pull request.

`npm ci` prints long warnings about ESLint 10. [Next.js announces them](https://nextjs.org/docs/app/api-reference/config/eslint), and the app works all the same.

| Command                         | What it does                                                 |
| ------------------------------- | ------------------------------------------------------------ |
| `npm run build` and `npm start` | Builds the app, then runs it as in production                |
| `npm run lint`                  | Checks the code with ESLint                                  |
| `npm test`                      | Tests the business rules with Jest                           |
| `npm run test:e2e`              | Builds the app, then tests it in a real browser (Playwright) |

Before the first `npm run test:e2e`, download the browser with `npx playwright install chromium`.

## Architecture

I can't change the API, so I tested it before I chose how to build the app:

| What the API does                                                        | What it means for the app                                                                 |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| It sends no CORS headers, so a browser can't call it directly.           | It needs a server in between.                                                             |
| A request takes about 0.2 to 2 seconds.                                  | Data that is already loaded stays on screen while it refreshes.                           |
| About one request in ten fails at random.                                | A failed read is sent again. After a failed change, the form keeps what the person typed. |
| Logging in gives a token that works for 24 hours. Nothing can cancel it. | The JavaScript of the page must never see this token.                                     |

So the browser only talks to a Next.js server, and only that server talks to the API:

```mermaid
flowchart LR
  browser["Browser<br>screens and loaded data"] -- "session cookie" --> server["Next.js server<br>pages and app/api"]
  server -- "token" --> api["API"]
```

- **Loading data.** The browser asks the Next.js server. The server takes the token from the cookie, adds it to the request, and passes the request on to the API.
- **Changing data.** The form checks the values first, so a mistake shows at once. The request then takes the same path, and the browser reloads the data that changed.
- **Logging in.** The API answers with a token. The server puts it in a cookie that the JavaScript of the page can't read.

This is the plan: the next pull requests build it, one feature at a time. The [architecture decision](docs/decisions/0001-architecture.md) gives the details: the folders, the rules for the code, and the other options.

## Decisions

The missing numbers come with the next pull requests.

### 1. `main` is protected

I work alone, so no teammate stops a mistake before it reaches `main`. A [GitHub rule](https://github.com/Patajuade/home-garden-frontend/rules) refuses direct pushes: every change goes through a pull request, and I can merge it only once the [CI](.github/workflows/ci.yml) is green.

**Why**

- `main` only holds code that passed the checks.
- The CI comes before the application, so every feature is checked from the start.
- It prepares a possible next step, continuous delivery: if each merge publishes a Docker image one day, that image will come from checked code.

**Options I rejected**

- Only writing the rule in this README. Nothing would stop me from forgetting it.
- A Git hook, a script that runs the checks on my machine before each push. `git push --no-verify` skips it.

**Downsides I accept**

- Even fixing a typo takes a pull request.
- Nobody else reviews my code before the merge.
- The repository has to be public, because GitHub charges for this rule on a private one.

### 2. Next.js

**Why**

- The browser can't call the API directly, so a server has to stand between them. Next.js provides it in the same project as the React app. This is called a [backend for frontend](https://nextjs.org/docs/app/guides/backend-for-frontend).
- This server keeps the token away from the JavaScript of the page.
- Next.js [tells screen readers](https://nextjs.org/docs/architecture/accessibility) that the page has changed, without any code from me.
- It prepares the structure of the pages in advance, so they show without waiting for the API ([decision 15](#15-cache-components)).
- I know it well, so my time goes to the app itself.

**Options I rejected**

- React Router. It includes a server too, but I would have to learn it. With only a few days, my own mistakes would be the biggest risk.
- Vite. Its proxy gets around CORS during development, but not in production. I would have to write and secure a server of my own.

**Downsides I accept**

- A Node.js server has to run, and each request makes one more stop.
- Security fixes come out almost every month, so Next.js has to stay up to date.

### 7. Tailwind CSS and plain HTML

Tailwind CSS gives the style. The rest is plain HTML, such as `<input>`, `<button>` and `<dialog>`, in a few small components of my own.

**Why**

- The app mostly needs fields, lists, buttons and a confirmation window. The browser already has them, and they work with a keyboard.
- There is no component library to download, to update or to trust.
- Tailwind CSS has a fixed list of sizes and colours, so the screens look alike.

**Options I rejected**

- shadcn/ui. I built the same page both ways. shadcn/ui added 40 kB of JavaScript instead of 1, and 600 lines of code to understand instead of 70.
- MUI. It has every component, but it added 65 kB.
- CSS Modules. They need no library, but I would have to choose every size and colour myself.

**Downsides I accept**

- I have to check that my components are accessible.
- The classes of Tailwind CSS make the components longer to read.

### 8. Jest and Playwright

Jest tests the business rules, which are plain functions. Playwright tests the screens: it opens the app in a real browser, and clicks like a person.

**Why**

- Playwright tests the whole app: the screen, the Next.js server and the cookie. In a trial app, I hid a bug in the server, which answered "saved" even when the API had failed. The component tests still passed. The Playwright test failed, as it should.
- Next.js [provides the configuration of Jest](https://nextjs.org/docs/app/guides/testing/jest), so the tests go through the same compiler as the app.

**Options I rejected**

- React Testing Library. It tests a component alone, usually in a simulated browser. That browser [can't open a `<dialog>`](https://github.com/jsdom/jsdom/issues/3294), which is my confirmation window.
- Vitest. It does the same job as Jest, but it brings Vite, a second build tool.

**Downsides I accept**

- Playwright is slower. The CI has to build the app and download a browser first.
- When a Playwright test fails, it doesn't say which component is wrong.
- Jest uses two packages with known vulnerabilities, `glob` and `minimatch`. They only run during the tests, never in the app. The [`overrides`](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#overrides) in `package.json` install the fixed versions, until Jest does it itself.

### 13. Code grouped by feature

Each subject has its own folder: `auth`, `gardens` and `plants`. I follow the [project structure of Bulletproof React](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md).

**Why**

- Everything about plants is in the same place: the calls, the business rules and the components. Each of the three has its own folder.
- A feature never imports another one, so I can change one without breaking the others. ESLint checks it.

**Options I rejected**

- One folder for each layer, for the whole app. A change about plants would touch several folders.
- A monorepo. It shares code between several apps, and there is only one.

**Downsides I accept**

- The app is small, so some folders only hold a few files.

### 15. Cache Components

[Cache Components](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents) is on, which is the default for a new Next.js project. It does two things here:

- During the build, Next.js prepares the structure of each page once.
- In the browser, the last pages that people leave stay in the document, hidden. They come back as people left them.

**Why**

- The API is slow, but the pages don't have to be. The structure of a page shows at once, then the data arrives.
- The next major version of Next.js [turns it on for everyone](https://nextjs.org/docs/app/api-reference/config/next-config-js/partialPrefetching). Starting with it is easier than adapting the whole app later.

**Options I rejected**

- Leaving it off. The forms would need less care, but I would have to adapt the whole app to the next major version.
- Keeping the data with it too (`use cache`). When this data gets too old, people wait for the API again. The browser can keep the old data on screen while the new data loads.

**Downsides I accept**

- A hidden page [keeps what people typed](https://nextjs.org/docs/app/guides/preserving-ui-state). Without care, a form left without saving opens again with that text, as if it was saved. So I follow one rule: when people leave a form, it goes back to what is saved. A form that adds something opens empty, and a form that changes something opens already filled in.
- Someone who leaves a new garden or a new plant without saving has to type it again.

### Smaller choices

| Choice               | Why                                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Prettier             | The code has a single style, so a diff only shows real changes.                                                                             |
| `.gitattributes`     | Without it, the formatting check fails on Windows.                                                                                          |
| Node.js 26 in the CI | It is the current LTS version. The app also runs on versions 22 and 24.                                                                     |
| Port 3001            | The API already uses port 3000.                                                                                                             |
| TypeScript 5         | Next.js installs this version. The ESLint rules for TypeScript don't accept version 7 yet.                                                  |
| `AGENTS.md`          | It gives AI tools my rules for this project. Next.js adds its own: read the documentation of the installed version before writing any code. |

## How I work

- One issue, one branch, one pull request, which closes its issue with `Closes #N`.
- Branches follow [Conventional Branch](https://conventional-branch.github.io/), for example `feat/issue-4-gardens`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), for example `feat: add the garden list`.
- Pull requests are merged with a merge commit, so the history keeps every small commit.
