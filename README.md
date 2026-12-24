# home-garden-frontend

Home assignment: a web interface to manage gardens and their plants, on top of an existing API.

## In one minute

People create an account, then manage their gardens and the plants in them. They see the target humidity of each plant, and the area that is left. The app tells them when a plant doesn't fit.

The five decisions that matter most:

1. **A Next.js server stands between the browser and the API.** The browser can't call the API directly, and the JavaScript of the page never sees the token of the session ([decisions 2](#2-nextjs) and [4](#4-the-session-in-a-cookie)).
2. **TanStack Query hides the slowness and the failures of the API.** What is already loaded shows at once, and a failed read is sent again. When a change fails, people keep what they typed ([decision 3](#3-tanstack-query)).
3. **The surface area rule is in plain functions, with their tests.** The app also refuses a case that the API lets through ([decision 5](#5-the-surface-area-rule)).
4. **The tools stay simple.** The screens are plain HTML with Tailwind CSS, without a component library or a state tool ([decisions 7](#7-tailwind-css-and-plain-html) and [10](#10-no-tool-for-the-state-of-the-app)).
5. **Every change is tested before it reaches `main`.** The CI tests the rules, the screens in a real browser, and the accessibility ([decisions 1](#1-main-is-protected), [8](#8-jest-and-playwright) and [9](#9-phones-and-accessibility)).

The end of this page answers [the bonus question](#bonus-speeding-up-the-data-used-most), and says [what I would do with more time](#with-more-time) and [how I used AI](#how-i-used-ai).

## Getting started

You need [Node.js](https://nodejs.org/) 22.19 or later. With `nvm` or `fnm`, run `nvm use` or `fnm use`: the `.nvmrc` file gives the version.

First, start the API. The app looks for it on http://127.0.0.1:3000. To use another address, set `API_URL`. Then run:

```sh
npm ci
npm run dev
```

Then open http://localhost:3001, and create an account.

To try it on a phone, connect the phone to the same network. Then start the app with the address of your computer, for example `npm run dev -- --hostname 192.168.1.10`, and open http://192.168.1.10:3001 on the phone. On Windows, this network has to be set as private. Otherwise, the firewall blocks the phone.

`npm ci` prints long warnings about ESLint 10. [Next.js announces them](https://nextjs.org/docs/app/api-reference/config/eslint), and the app works all the same.

| Command                         | What it does                                                 |
| ------------------------------- | ------------------------------------------------------------ |
| `npm run build` and `npm start` | Builds the app, then runs it as in production                |
| `npm run lint`                  | Checks the code with ESLint                                  |
| `npm test`                      | Tests the business rules with Jest                           |
| `npm run test:e2e`              | Builds the app, then tests it in a real browser (Playwright) |
| `npm run types`                 | Writes the types of the API again, when the API changes      |

If Safari goes back to the login page with `npm start`, use another browser or `npm run dev`. [Before version 27](https://developer.apple.com/documentation/safari-release-notes/safari-27-release-notes), Safari refuses a `Secure` cookie on `http://localhost`.

Before the first `npm run test:e2e`, download the browser with `npx playwright install chromium`. These tests start a small fake API, so they don't need the real one. They make it fail on purpose, so lines like `[WebServer] POST /plants 500` are normal: they come from the log of the server ([decision 16](#16-security)).

## Architecture

When two goals pulled in different directions, I chose in this order: safe, then fast, then easy for everyone to use.

I can't change the API, so I tested it before I chose how to build the app:

| What the API does                                                        | What it means for the app                                                                 |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| It sends no CORS headers, so a browser can't call it directly.           | It needs a server in between.                                                             |
| A request takes about 0.2 to 2 seconds.                                  | Data that is already loaded stays on screen while it refreshes.                           |
| About one request in ten fails at random.                                | A failed read is sent again. After a failed change, the form keeps what the person typed. |
| Logging in gives a token that works for 24 hours. Nothing can cancel it. | The JavaScript of the page must never see this token.                                     |
| It lets a garden shrink below the area that its plants use.              | The app has to refuse it ([decision 5](#5-the-surface-area-rule)).                        |

So the browser only talks to a Next.js server, and only that server talks to the API:

```mermaid
flowchart LR
  browser["Browser<br>screens and loaded data"] -- "session cookie" --> server["Next.js server<br>pages and app/api"]
  server -- "token" --> api["API"]
```

- **Loading data.** The browser asks the Next.js server. The server takes the token from the cookie, adds it to the request, and passes the request on to the API.
- **Changing data.** The form checks the values first, so a mistake shows at once. The request then takes the same path, and the browser reloads the data that changed.
- **Logging in.** The API answers with a token. The server puts it in a cookie that the JavaScript of the page can't read.

### How the code is organised

The code is grouped by feature. Each feature has three layers, and each layer has one job:

```text
src/
  app/            the pages, each one with its screen in _components
    api/          the addresses that the browser calls
  features/       auth, gardens and plants, each one with:
    components/   the interface: the forms and the lists
    rules/        the business rules, without React or the network
    api/          the requests, and what TanStack Query keeps
  components/     the shared pieces: Button, Field, Dialog…
  lib/            the shared tools: the session, the call to the API, the sum of the areas…
  types/          the types generated from the API
```

Imports only go one way: `app` uses `features`, which use `components`, `lib` and `types`. A feature never imports another one: when a page needs two of them, its screen puts them together. ESLint refuses the rest.

So each change has its place:

| To change                                       | Go to                                                 |
| ----------------------------------------------- | ----------------------------------------------------- |
| A business rule, or the message of a mistake    | `rules`, in the feature. Its Jest test is next to it. |
| What people see                                 | `components`, in the feature                          |
| How the data is loaded, saved or refreshed      | `api`, in the feature                                 |
| A new try after a failure, the end of a session | [`src/lib/query-client.ts`](src/lib/query-client.ts)  |
| What the server sends to the API                | [`src/lib/call-api.ts`](src/lib/call-api.ts)          |
| Who can open a page                             | [`src/proxy.ts`](src/proxy.ts)                        |

The [architecture decision](docs/decisions/0001-architecture.md) compares this structure with the other options, and gives its good and bad sides.

## Decisions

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
- Next.js [tells screen readers](https://nextjs.org/docs/architecture/accessibility) that the page has changed. I only had to move the keyboard focus myself ([decision 9](#9-phones-and-accessibility)).
- It prepares the structure of the pages in advance, so they show without waiting for the API ([decision 15](#15-cache-components)).
- I know it well, so my time goes to the app itself.

**Options I rejected**

- React Router. It includes a server too, but I would have to learn it. With only a few days, my own mistakes would be the biggest risk.
- Vite. Its proxy gets around CORS during development, but not in production. I would have to write and secure a server of my own.

**Downsides I accept**

- A Node.js server has to run, and each request makes one more stop.
- Security fixes come out almost every month, so Next.js has to stay up to date.

### 3. TanStack Query

The browser asks for the gardens, and [TanStack Query](https://tanstack.com/query/latest) keeps them in memory.

**Why**

- The API is slow. What is already loaded shows at once, then updates by itself.
- About one read in ten fails. TanStack Query [tries again up to three times](https://tanstack.com/query/latest/docs/framework/react/guides/query-retries), so an error only shows after four failures in a row. If the failures are independent, that is one read in ten thousand.
- A saved garden is in the list at once, without waiting for the API again.

Three kinds of requests are never sent again by the app:

- A request that the API refuses, for example when the session has ended. The answer would be the same.
- A request without an answer after 10 seconds. With four tries, the message would only show after 47 seconds.
- A change. If only the answer got lost, a second try would create the same garden twice.

Each time people open a page, its data is loaded again behind what is already on the screen. This is the [default of TanStack Query](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults), and I kept it: a change made on another device shows up.

When the app can't refresh what it shows, the old data stays on the screen. A message says that it may be out of date.

When the session ends, the server deletes the cookie, and the browser opens the login page. This is in one place, [`src/lib/query-client.ts`](src/lib/query-client.ts), for every request.

**Options I rejected**

- Loading the data on the server, as Next.js does by default. Coming back to a page would mean waiting for the API again.
- SWR. It is smaller, but it shows the error as soon as a read fails, and only tries again a few seconds later.
- `useEffect` and `fetch`. I would have to write the memory and the new tries myself.
- Showing a change before the API accepts it, which is called an [optimistic update](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates). About one change in ten fails, so a new plant could appear, then disappear. I prefer a short wait, with a button that says "Saving…".

**Downsides I accept**

- It is one more library: [about 17 kB](https://bundlejs.com/?q=@tanstack/react-query@5.108.9) once compressed. To check it, open the link and press "Build".
- On the first page, the data arrives after the JavaScript.

### 4. The session in a cookie

When someone logs in, the API gives a token. The Next.js server stores it in a cookie:

| Setting                | Effect                                                    |
| ---------------------- | --------------------------------------------------------- |
| `httpOnly`             | The JavaScript of the page can't read the token.          |
| `Secure`               | Online, the cookie only travels over HTTPS.               |
| `SameSite=Lax`         | It isn't sent with a change that comes from another site. |
| Expires after 24 hours | It ends with the token.                                   |

Every request first goes through [`src/proxy.ts`](src/proxy.ts). It refuses a change that comes from another site, and it sends people who aren't logged in to the login page. The API still checks the token at each request.

**Why**

- If a script is ever injected in the page, it can't steal the token.
- A new page or a new address of the server is protected from the start, because these checks are in one place.
- Logging in and logging out load the page again, so nothing from the previous person stays in memory. Pages behind the login are sent with `Cache-Control: no-store`, so the "Back" button doesn't show them after logging out.

**Options I rejected**

- `localStorage`. An injected script could read everything in it. [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html#local-storage) says not to store session identifiers there.
- `SameSite=Strict`. Someone who opens the app from a link on another site would look logged out.
- Encrypting the cookie. A stolen encrypted cookie works just as well, and the token only holds the id of the user and two dates.
- Checking the session in each page. The title would show for a moment before the login page, and a new page could forget the check.

**Downsides I accept**

- An injected script can't steal the token, but it could still act while the page is open.
- The API can't cancel a token. A stolen one works until it expires, even after logging out.
- The API has no refresh token, so a session can't be renewed. After 24 hours, people have to log in again, and a form that isn't saved is lost.
- `Secure` is off during development, because Safari refuses such a cookie on `http://localhost` [before version 27](https://developer.apple.com/documentation/safari-release-notes/safari-27-release-notes).

#### New passwords

A new password needs at least 15 characters, typed twice. The app refuses the email address itself, and a short list of very common passwords.

- [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#implement-proper-password-strength-controls) calls a password weak below 15 characters when there is no second factor. It also advises against rules such as "one capital letter and one number".
- The API can't change or recover a password. Typing it twice avoids losing the account because of a typing mistake.
- The list comes from the [100,000 most used passwords](https://github.com/danielmiessler/SecLists/tree/master/Passwords/Common-Credentials) of the British cyber security centre. I only kept the simplest ones of 15 characters or more. A bigger list would refuse more, but every browser would have to download it.
- The app is the only one to check this: the API accepts 8 characters from anyone who calls it directly.

### 5. The surface area rule

The plants of a garden can't need more space than the garden has. It is the main business rule of the app, and it has three cases:

- **Adding a plant.** It has to fit in the area left. If it doesn't, the message gives both areas.
- **Editing a plant.** Its old area isn't counted, or it would be there twice.
- **Shrinking a garden.** It can't become smaller than what its plants use.

The rule is in plain functions, without React or the network. I wrote its tests first. The forms for plants and gardens use it. The page of a garden also shows the area used and the area left, so people know what still fits before they fill in a form.

**Why check it in the app, when the API does too**

- The API misses a case: a full garden of 10 m² can shrink to 5 m².
- The API is slow. The app answers at once.

**Options I rejected**

- Waiting for the answer of the API. The person would wait up to 2 seconds, and shrinking a garden would not be checked.
- Checking it in the Next.js server. It would have to load the plants again before each change.

**Downsides I accept**

- The rule exists in two places. If it changes in the API, it has to change here too.
- The app only knows what it has loaded. If someone adds a plant on another device while a garden shrinks, the garden can end up too small. Only the API could prevent that.
- For a computer, 0.1 + 0.2 is 0.30000000000000004. The app rounds to the nearest square millimetre, so it accepts these two plants in 0.3 m². The API doesn't round, and refuses them. The form then says so, and asks for a slightly smaller area. The app could send 0.19999999999999998 instead of 0.2, but I don't want to change what people typed. The real fix is to round in the API.

### 6. React Hook Form and Zod

[React Hook Form](https://react-hook-form.com) follows what people type, and [Zod](https://zod.dev) holds the rules: what a field accepts, and the message when it doesn't.

**Why**

- About one request in ten fails. Everything people typed stays on the screen, so they can try again.
- After a mistake, the keyboard focus goes to the first field to correct.
- The rules are outside the screens, so Jest tests them without a page.

**Options I rejected**

- React alone. It [empties the fields](https://react.dev/reference/react-dom/components/form) after each submission, and here it would do it even when the API fails.
- The validation of the browser (`required`). Its messages change from one browser to another.
- TanStack Form. It does about the same, but fewer developers know it.

**Downsides I accept**

- They add 46 kB of JavaScript to every page, once compressed, because every page has a form, or a window with one. The browser downloads them once, with the login page. To check it, run `npm run build` and `npm start`, open the network tab of the browser, and search for `ZodError`: it is in that file.
- Some rules are both in the API and in the app. If one changes, the other has to follow.

### 7. Tailwind CSS and plain HTML

Tailwind CSS gives the style. The rest is plain HTML, such as `<input>`, `<button>` and `<dialog>`, in a few small components of my own.

**Why**

- The app mostly needs fields, lists, buttons and a few windows. The browser already has them, and they work with a keyboard.
- There is no component library to download, to update or to trust.
- Tailwind CSS has a fixed list of sizes and colours, so the screens look alike.

**Options I rejected**

- shadcn/ui. I built the same page both ways. shadcn/ui added 40 kB of JavaScript instead of 1, and 600 lines of code to understand instead of 70.
- MUI. It has every component, but it added 65 kB.
- CSS Modules. They need no library, but I would have to choose every size and colour myself.

**Downsides I accept**

- I have to check that my components are accessible ([decision 9](#9-phones-and-accessibility)).
- The classes of Tailwind CSS make the components longer to read.

### 8. Jest and Playwright

Jest tests the business rules, which are plain functions. Playwright tests the screens: it opens the app in a real browser, and clicks like a person. It also checks that everyone can use them ([decision 9](#9-phones-and-accessibility)).

**Why**

- Playwright tests the whole app: the screen, the Next.js server and the cookie. In a trial app, I hid a bug in the server, which answered "saved" even when the API had failed. The component tests still passed. The Playwright test failed, as it should.
- Next.js [provides the configuration of Jest](https://nextjs.org/docs/app/guides/testing/jest), so the tests go through the same compiler as the app.

**Options I rejected**

- React Testing Library. It tests a component alone, usually in a simulated browser. That browser [can't open a `<dialog>`](https://github.com/jsdom/jsdom/issues/3294), which all my windows use.
- Vitest. It does the same job as Jest, but it brings Vite, a second build tool.

**Downsides I accept**

- Playwright is slower. The CI has to build the app and download a browser first.
- When a Playwright test fails, it doesn't say which component is wrong.
- Jest uses two packages with known vulnerabilities, `glob` and `minimatch`. They only run during the tests, never in the app. The [`overrides`](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#overrides) in `package.json` install the fixed versions, until Jest does it itself.

### 9. Phones and accessibility

The app has to work on a small phone, with the keyboard only, and with a screen reader. The target is level AA of [WCAG 2.2](https://www.w3.org/TR/WCAG22/), the accessibility rules of the W3C.

**Why**

- I assumed people will use the app in their garden, so on a phone.
- It is for the whole family, whatever their age or their eyesight.
- Level A sets no minimum contrast for the text. The W3C [advises against](https://www.w3.org/TR/WCAG22/#cc1) asking for level AAA on a whole site, because some content can't meet it.

**What the CI checks**

[`e2e/accessibility.spec.ts`](e2e/accessibility.spec.ts) opens 17 screens: the pages, the windows, and what they show while loading or after a mistake. It checks each one at three widths: 320 px for a small phone, 200 px for a phone of 400 px with the text at 200%, and 1280 px for a computer.

- [axe](https://playwright.dev/docs/accessibility-testing) finds no error, such as a field without a label or a text that is too pale.
- Nothing is wider than the screen.
- Every button, field and link is at least 44 px high, which is easy to press. [Level AA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) only asks for 24 px.
- Every list says that it is a list, and no text is cut in pieces. axe doesn't check these two points.

Two more tests add a garden and a plant: one with the keyboard only, one with a finger on a small phone.

**What I had to add**

- **The focus on the new page.** Next.js changes the page without loading it again, and [leaves the focus](https://nextjs.org/docs/app/guides/upgrading/version-16#other-experimental-flags-removed-in-nextjs-16) where it was. The button that had it is gone, so the Tab key left the page. [`FocusNewPage`](src/components/focus-new-page.tsx) moves the focus to the new page, [as Angular advises too](https://angular.dev/best-practices/a11y#focus-management-after-navigation).
- **Messages that are read aloud.** Most screen readers only read a new message if its place [is already in the page](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA19). So `QueryStatus`, `Message` and `Button` keep an empty place ready. People hear "Loading the plants…", then "Finished loading the plants.", and "Saving…", then why it failed. The place of a failure only holds text, [never a button](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role): when something changes in it, a screen reader reads all of it again.
- **A title for each garden**, such as "Balcony - Home Garden". It is what a screen reader says when the page opens. The name comes from the API after the page, so the [`<title>`](https://react.dev/reference/react-dom/components/title) of React writes it.

**What I found with my iPhone**

Neither axe nor the tests had seen these problems.

With VoiceOver, the screen reader of the iPhone, each text of a card was read on its own, and nothing said that I was on another card:

- **The texts of a card were separate.** Now the whole card of a garden is [one link](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-a-element), and one swipe reads it. A plant card also has two buttons, which a link can't contain. So its texts are in a button of their own, which opens "Edit plant". A screen reader reads [a button](https://www.w3.org/TR/wai-aria-1.2/#button) in one go.
- **The lists weren't announced.** Tailwind removes their bullets, and Safari then ignores them. [Tailwind advises](https://tailwindcss.com/docs/preflight#lists-are-unstyled) adding `role="list"`.
- **Some texts were in several pieces.** React writes `Loading {name}…` as three texts, and VoiceOver can stop at each one. A template string writes only one.

The link only contains `div` and `span` elements, because an iPhone [splits a link](https://bugs.webkit.org/show_bug.cgi?id=277378) that contains a heading or a paragraph. Apple fixed this in the code of WebKit in December 2026, but no version of Safari has the fix yet.

The date field of a plant was wrong too:

- **It went out of its window.** On an iPhone, Safari [adds the padding](https://github.com/WebKit/WebKit/blob/safari-7626.1.17.18-branch/Source/WebCore/rendering/cocoa/RenderThemeCocoa.mm#L3195) to the width of a date field. [`appearance: none`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/appearance) removes the style of the browser, and this rule with it.
- **Nothing showed that it opens a calendar.** On an iPhone, an empty date is a blank field, without an icon. So the app adds one.

These two fixes are only for iPhones and iPads. Elsewhere the field already works, and `appearance: none` would remove the arrow that older versions of Chrome draw on Android. CSS has no standard way to find an iPhone, so the rule looks for `-webkit-touch-callout`, which [only iPhones and iPads have](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/-webkit-touch-callout#browser_compatibility).

**Options I rejected**

- Only running axe. It didn't see that the focus was lost. The test with the keyboard did.
- Keeping the link on the name, stretched over the card. A screen reader then says a [shorter link](https://inclusive-components.design/cards/), which is better for a card with a lot of text. A garden only has a few short texts.
- Moving "Edit" and "Delete" out of the plant card. One swipe would read it all, but everyone would need one more step to delete a plant.
- Writing the title in a `useEffect`. Next.js sometimes writes its own title after it.

**Downsides I accept**

- [Automatic tests don't find every problem](https://playwright.dev/docs/accessibility-testing), and the CI has no iPhone. So I also have to try each new screen by hand.
- A plant takes three swipes with VoiceOver: its texts, "Edit", then "Delete". The first two open the same window.
- axe doesn't check the contrast of the borders. The lowest is about 4.4, and WCAG asks for 3. To check it, paste `#79716b` and `#f5f5f4` in the [WebAIM contrast checker](https://webaim.org/resources/contrastchecker/).
- The CI only uses Chromium, the base of Chrome and Edge. The same tests pass in Firefox. To run them, add `{ name: "firefox", use: devices["Desktop Firefox"] }` to the projects of `playwright.config.ts`, then run `npx playwright install firefox` and `npm run test:e2e`.

### 10. No tool for the state of the app

There is no Redux and no Zustand. Everything the app has to remember already has a place:

| What the app remembers               | Where                                      |
| ------------------------------------ | ------------------------------------------ |
| The gardens, the plants, the account | TanStack Query                             |
| Loading, saving, failures            | TanStack Query                             |
| The garden that is open              | The address of the page                    |
| A window, open or closed             | `useState`, in the component that opens it |
| What people type                     | The form (decision 6)                      |
| The session                          | The cookie (decision 4)                    |

**Why**

- Nothing is left for the screens to share.
- There are fewer places to empty when someone logs out.

**Options I rejected**

- Redux Toolkit. It keeps track of every change, which helps in a big app, but it needs more code.
- Zustand. It is small, but I would have nothing to put in it.

**Downsides I accept**

- If two distant screens have to share something that doesn't come from the API, I will have to change this decision.

### 11. Types generated from the API

[Orval](https://orval.dev) reads the OpenAPI document of the API, and writes its types in [`src/types/api.ts`](src/types/api.ts). It only writes the types: I write the requests myself.

**Why**

- If a form forgets a field that the API needs, the build fails.
- When the API changes, one command updates the types, and TypeScript shows what to correct.
- Types disappear during the build, so they add nothing to the app.

**Options I rejected**

- Generating the requests too. It would be more than 2,000 lines, and I want to decide what happens after each error.
- Writing the types by hand. TypeScript would believe a typing mistake.
- `openapi-typescript`. It [has stopped](https://github.com/openapi-ts/openapi-typescript/issues/2874), even for security fixes.

**Downsides I accept**

- Types check my code, not what the API really sends.
- Orval only writes the types of the objects. The API may also send `null` instead of an empty list: I had to write that myself, in `get-gardens.ts` and `get-plants.ts`.
- Orval installs many packages. They only run during development.

### 12. No offline mode

People can't open the app without a connection. If the connection drops while they use it, what is on the screen stays. A message says that it may be out of date, and they can try again.

By default, TanStack Query [waits for the connection](https://tanstack.com/query/latest/docs/framework/react/guides/network-mode) before it sends anything. The button would stay on "Saving…", and someone who closes the page would lose their garden without knowing it. With `networkMode: "always"`, a message shows at once.

The link of each garden has [`prefetch`](https://nextjs.org/docs/app/api-reference/components/link#prefetch): Next.js prepares the page of the garden before the click. If the connection drops, the garden still opens, and its plants have a "Try again" button. Without it, the browser shows its own error page. A test in `e2e/plants.spec.ts` cuts the connection to check this.

**Why**

- No copy of the gardens, with their location, stays on the phone.
- It is simpler, and the assignment doesn't ask for it.

**Options I rejected**

- Keeping the data on the device, with a service worker. It is one more tool, and private data to protect.
- Saving changes offline. The API could refuse them later, and people would have to correct them.

**Downsides I accept**

- Someone in a garden without a connection can't open the app.
- Next.js prepares one page for each garden on the screen, even if nobody opens it.

### 13. Code grouped by feature

Each subject has its own folder: `auth`, `gardens` and `plants`. I follow the [project structure of Bulletproof React](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md).

**Why**

- Everything about plants is in the same place: the calls, the business rules and the components. Each of the three has its own folder.
- A feature never imports another one, so I can change one without breaking the others. ESLint checks it.

**Gardens and plants work the same way**

- A screen, in `src/app`, asks TanStack Query for the data. It shows `QueryStatus` while the data loads, or when it can't be loaded.
- The lists and the forms, in `src/features`, receive the data they show as props. They only send a change: a form saves, and the list of plants deletes.
- The same form adds and edits. When it receives a garden or a plant, it opens already filled in.
- One garden comes from the list that is already loaded, with the [`select`](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations#select) option of TanStack Query. The API isn't asked twice.

**Options I rejected**

- One folder for each layer, for the whole app. A change about plants would touch several folders.
- A monorepo. It shares code between several apps, and there is only one.

**Downsides I accept**

- The app is small, so some folders only hold a few files.

### 14. A simple design

A green header, white cards, and the humidity in blue. I compared three styles before I wrote the screens.

**Why**

- The target humidity is what people come to read in the garden, so it is the first thing they see.
- Each colour has one meaning: green for the garden and the main action, blue for water, red for a mistake. A word always says the same thing, because some people can't tell red from green.
- It is fast: there is no font to download, and only one small image, the calendar icon on iPhones.

**A list on a phone, a table on a computer**

On a small screen, each plant is a card. From 1024 px, a table makes it easy to compare them. Both are in the page and CSS shows only one, so screen readers ignore the other. Turning one table into cards with CSS would be shorter, but [some browsers then stop announcing it as a table](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/display).

**Options I rejected**

- The same style without cards. It takes less space, but the humidity is harder to see.
- Black and white. The contrast is the strongest, but it feels cold for a family app.
- A dark theme. Each colour would have to be chosen and checked twice.

**Downsides I accept**

- The plants are written twice in the page.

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
- A window would still be open when people come back. So it closes when they leave, and its form disappears with it.
- Someone who leaves a form without saving has to type it again.

### 16. Security

The [OWASP Top 10](https://top10.owasp.org/2025/) is the best known list of risks for a web app. For each risk of its 2025 version, here is what protects this one:

| Risk                                      | What protects the app                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Broken access control                  | The API checks the token at each request, and refuses the gardens or the account of someone else. The Next.js server refuses a change that comes from another site ([decision 4](#4-the-session-in-a-cookie)).                                                                                                                            |
| 2. Security misconfiguration              | Every answer has the three headers below. When a request fails, the page only gets a number, never the details that the API gives.                                                                                                                                                                                                        |
| 3. Software supply chain failures         | `package-lock.json` sets the exact version of every package. `npm audit` finds no known vulnerability, and GitHub warns me about new ones ([Dependabot alerts](https://docs.github.com/en/code-security/concepts/supply-chain-security/about-dependabot-alerts)). A package can't run a script when it is installed ([`.npmrc`](.npmrc)). |
| 4. Cryptographic failures                 | Online, the cookie only travels over HTTPS, and so does everything else after the first visit. The browser doesn't store the private pages, and the app never stores a password.                                                                                                                                                          |
| 5. Injection                              | React shows what people type as text, so it can't become code. The server turns the ids of an address into numbers before it calls the API.                                                                                                                                                                                               |
| 6. Insecure design                        | The architecture keeps the token away from the JavaScript of the page. A plant that doesn't fit is refused twice: by the form, then by the API.                                                                                                                                                                                           |
| 7. Authentication failures                | A new password has at least 15 characters. Logging in never says which of the two is wrong. A session ends after 24 hours.                                                                                                                                                                                                                |
| 8. Software or data integrity failures    | The page loads no code from another site. Every change goes through a pull request and the CI, which [can only read](https://docs.github.com/en/actions/reference/security/secure-use) the code. The API refuses a token that someone modified.                                                                                           |
| 9. Security logging and alerting failures | The server logs each call to the API that fails, for example `POST /plants 400`. This log never holds an email address, a password or the token.                                                                                                                                                                                          |
| 10. Mishandling of exceptional conditions | The server stops waiting for the API after 10 seconds. The screen says what failed, or what may be out of date, and people keep what they typed.                                                                                                                                                                                          |

[`next.config.ts`](next.config.ts) sets three headers from the [list of Next.js](https://nextjs.org/docs/app/api-reference/config/next-config-js/headers):

| Header                      | What it does                                                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `Content-Security-Policy`   | The page can't load or call anything from another site, nor send a form there. Another site can't show the app in a frame. |
| `Strict-Transport-Security` | Online, the browser only uses HTTPS after the first visit, for two years.                                                  |
| `X-Content-Type-Options`    | The browser trusts the type of each file, instead of guessing it.                                                          |

During development, the policy also allows `'unsafe-eval'`, because React needs it there to explain its errors.

By default, Zod runs code made from text to check values faster, and the policy blocks it. The forms still worked, but Firefox showed an error in its console. [`src/instrumentation-client.ts`](src/instrumentation-client.ts), which Next.js [runs before the app](https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation-client), tells Zod [not to try](https://zod.dev/compile).

**Why**

- If one protection fails, another one still works. React stops injected code. If some code still got through, the policy would limit what it can load, and the cookie would hide the token from it.
- A hacked package can attack as soon as it is installed, so [OWASP advises](https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html) `ignore-scripts=true`. The project works without these scripts.

**Options I rejected**

- A stricter policy, which also blocks the scripts written in the page. Next.js [gives two ways](https://nextjs.org/docs/app/guides/content-security-policy), but the app stops working with both. A nonce needs every page to be made again for each visit, while the pages of the app are prepared during the build ([decision 15](#15-cache-components)). Subresource Integrity is experimental, and it doesn't cover the scripts that Next.js writes in the page.
- `upgrade-insecure-requests`, which the same guide adds to the policy. The app only uses relative addresses, so it brings nothing. With it, the app doesn't start on `http://localhost` in WebKit, the engine of Safari.
- The other headers of the list. `frame-ancestors`, in the policy, replaces `X-Frame-Options`. `Referrer-Policy` hides the addresses of the app from other sites, but the app has no link to another site. `Permissions-Policy` [only works in Chrome and Edge](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy#browser_compatibility), and every browser asks people before it gives their camera or their position. `X-DNS-Prefetch-Control` is about speed.
- Counting the wrong passwords in the Next.js server. Someone could still call the API directly.

**Known limits**

- The API accepts any number of wrong passwords. In a trial, it checked 60 in less than 3 seconds. The API, or its host, should slow them down.
- An injected script would still run, because Next.js needs `'unsafe-inline'` for its own scripts. It couldn't read the token, or load more code from another site, but it could act in the app while the page is open.
- There is no second factor, and a stolen token works until it expires.
- Creating an account says when an email address is already used, so anyone can check if someone has an account. The API sends no email, so there is no other way to explain what went wrong.
- Nobody is warned when the log shows an attack. That needs a host and a monitoring tool.
- The server calls the API over HTTP, which is fine on one computer. Online, `API_URL` has to be an HTTPS address.

To check it, run `npm audit`, then `npm run test:e2e`. [`e2e/security.spec.ts`](e2e/security.spec.ts) checks the headers, that the app never does what the policy blocks, and that the page never receives the token.

### Smaller choices

| Choice                  | Why                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prettier                | The code has a single style, so a diff only shows real changes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `.gitattributes`        | Without it, the formatting check fails on Windows.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Node.js 26              | It is the current LTS version. `.nvmrc` gives it to the CI and to my computer, so both run the same one. The app also runs on versions 22 and 24. orval asks for 22.19, so `engines` in `package.json` makes npm show a warning with an older version.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Port 3001               | The API already uses port 3000.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| TypeScript 5            | Next.js installs this version. The ESLint rules for TypeScript don't accept version 7 yet.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `AGENTS.md`             | It gives AI tools my rules for this project ([how I used AI](#how-i-used-ai)). Next.js adds its own: read the documentation of the installed version before writing any code.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Loading                 | Grey shapes stand where the data will be, so the page moves less when it arrives. `QueryStatus` receives the shape of each screen, and `Skeleton` draws one bar. A screen reader hears "Loading your gardens…". The shapes [don't move](https://tailwindcss.com/docs/animation#supporting-reduced-motion) for people who turned animations off. If a screen changes a lot, its shape has to follow.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| "Try again" after a bug | It empties the memory of TanStack Query, then calls the [`retry`](https://nextjs.org/docs/app/api-reference/file-conventions/error#retry) of Next.js. Without the first step, the same data could cause the same bug again.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 2,5 or 2.5              | The forms accept both, because the keypad of some phones only has a comma.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Examples in the fields  | They are placeholders, so the forms stay short. A placeholder disappears when people type, so it only gives an example. The label stays visible, and a message explains each mistake.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Account menu            | The icon in the header shows who is logged in, and holds "Edit account" and "Log out". It uses the [`popover`](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using) attribute of HTML: the browser closes it with Escape or a click outside, without any code of mine. [`position-area`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position-area) puts it under the icon. Before Safari 26 or Firefox 147, it opens in the middle of the screen.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Name and age            | They are optional, because the API can create an account without them. The form to create an account only asks for the name, so it stays short. The window to edit the account also has the age.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Forms in a window       | People stay on the page they were reading, and the first field is ready to type in. A page of its own was heavier for a short form. The window is in the page only while it is open, [as the React documentation shows](https://react.dev/learn/synchronizing-with-effects#controlling-non-react-widgets), so its form always starts from what is saved. Once a change is sent, the window stays open until the answer: the app can't take the change back, and people have to know if it fails. "Cancel" does nothing during that time, and [`closedby`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#closedby) stops Escape. Safari only has this attribute since version 27.3: before that, Escape still closes the window, and nothing shows if the change fails. Next.js can also [give each window an address](https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes#modals), but it needs more files, and nobody has to share the address of a form. |
| One `Dialog` component  | Adding, editing and deleting all use it. It has the title, the failure message and the two buttons, and it receives the rest as props. So the buttons are in the same place in every window: on the right, "Cancel" first, then the main action. [Apple gives the same order](https://developer.apple.com/design/human-interface-guidelines/alerts).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Confirming a deletion   | The API can't bring anything back. The window is the [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) of HTML: it keeps the keyboard inside, and Escape closes it, without a library. "Cancel" is selected first.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Long texts              | The API has no limit, so a card cuts a long name or description after two lines. The page of the garden shows them in full: opening it works with a mouse, a finger or a keyboard, unlike a tooltip. The forms accept 60 characters for a name, and 200 for a description.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

## Bonus: speeding up the data used most

This is a theoretical answer: none of it is in the code.

The data used most is the list of gardens and their plants. People read it often and rarely change it. TanStack Query already shows it at once when they come back to a page. But it forgets everything when the tab closes, so the next visit waits for the API again.

I would add a shared cache, such as Redis, next to the Next.js server:

- **Reading.** The server keeps the answers of the API. The next visit gets them without waiting for the API, even on another device, and even when the API fails.
- **Writing.** Every change goes through this server. When a change succeeds, the server deletes the answers that are now out of date. The others can stay for a long time, such as a day.
- **Privacy.** Each answer is stored under the id of its user. Today, a forged token gives nothing, because the API refuses it. With this cache, the server would answer without asking the API, and it can't check the token itself: only the API has the secret. So it would have to sign the cookie when people log in, then check the signature and the end of the session at each request.

Next.js can do it with Cache Components, which is already on ([decision 15](#15-cache-components)). [`use cache: remote`](https://nextjs.org/docs/app/api-reference/directives/use-cache-remote) keeps an answer in a shared cache, and [`revalidateTag`](https://nextjs.org/docs/app/api-reference/functions/revalidateTag) deletes it after a change. TanStack Query would stay, to keep the old data on screen while the new data loads.

**Another option I rejected**

- Keeping the data in the browser between two visits, which TanStack Query [can do](https://tanstack.com/query/latest/docs/framework/react/plugins/persistQueryClient). Private data, such as the location of a garden, would stay on the device.

**Limits**

- The first visit still waits for the API. The cache only helps people who come back, because nobody shares their gardens.
- A change made directly through the API, without the app, would only show once the old answer expires.
- It is one more service to run and to secure.

The best place for this cache is the API itself. It sees every change, and it already checks every token. But I can't change it.

## With more time

In the app, in this order:

1. **A page with all the plants**, from every garden, for people who have several. It has to work even when one of the gardens fails to load.
2. **A search field and a filter by type** in the list of plants. The API sends all the plants of a garden at once, so the app can filter them without asking again.
3. **Moving a plant to another garden**, and **deleting the account**. The API allows both, but the assignment doesn't ask for them.

To put it online, once the API is online too:

- A Docker image, published after each merge ([decision 1](#1-main-is-protected)).
- A monitoring tool, which warns someone when the log shows many failures or an attack.

In the API, if I could change it:

- **Limit the wrong passwords**, and make it possible to cancel a token ([decision 16](#16-security)).
- **Refuse a garden that becomes too small for its plants**, and round the areas ([decision 5](#5-the-surface-area-rule)).
- **Send the lists page by page.** Today, someone with 1,000 plants in a garden receives them all at once.

## How I work

- One issue, one branch, one pull request, which closes its issue with `Closes #N`.
- Branches follow [Conventional Branch](https://conventional-branch.github.io/), for example `feat/issue-4-gardens`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), for example `feat: add the garden list`.
- Pull requests are merged with a merge commit, so the history keeps every small commit.

## How I used AI

I used an AI assistant, Claude Code, for parts of the project. It searched the documentation, ran trials, and wrote the tests and this README. I chose what to build and how, I asked for sources and proof, and I had it change what didn't convince me. I commit, push and merge everything myself.

**Exemples of when I didn't follow it**

- It proposed Hey API to generate the types. That project seemed paused to me, so I asked for a comparison, and chose Orval ([decision 11](#11-types-generated-from-the-api)).
- It advised me to leave Cache Components off. I turned it on, so that the app is ready for the next major version of Next.js ([decision 15](#15-cache-components)).
- It found a way to make the API accept 0.1 m² and 0.2 m² in 0.3 m²: sending a slightly smaller number. I had it removed, because the app would change what people typed ([decision 5](#5-the-surface-area-rule)).

**Exemples of what it had missed**

- It accepted passwords of 8 characters, like the API. I showed it the page of OWASP, and the minimum became 15 ([decision 4](#new-passwords)).
- Every test passed, but VoiceOver on my iPhone read each text of a card on its own ([decision 9](#9-phones-and-accessibility)).
- It wrote a component that only wrapped one button. I asked for a single `Dialog` for all the windows instead.

**How the result is checked**

- **By sources.** The recommendations come from official documentation when there is one, and this README links to them.
- **By tools.** ESLint, TypeScript, Jest, Playwright and the build check every pull request, whoever wrote the code.
- **By testing the tests.** One test checks that the page never receives the token. It passed, but it still passed when the token was leaked on purpose. It was rewritten, and now it fails with that leak.
- **By rules.** [`AGENTS.md`](AGENTS.md) gives them to any AI tool: read the documentation first, do only what the issue asks, run the checks, and never commit.
