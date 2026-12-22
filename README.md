# home-garden-frontend

Home assignment: a web interface to manage gardens and their plants, on top of an existing API.

## Getting started

The application is not here yet: it starts with the next pull request. For now, the repository holds the checks that every change has to pass.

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

### Smaller choices

| Choice           | Why                                                             |
| ---------------- | --------------------------------------------------------------- |
| Prettier         | The code has a single style, so a diff only shows real changes. |
| `.gitattributes` | Without it, the formatting check fails on Windows.              |
| Node.js 26       | It is the current LTS version.                                  |

## How I work

- One issue, one branch, one pull request, which closes its issue with `Closes #N`.
- Branches follow [Conventional Branch](https://conventional-branch.github.io/), for example `feat/issue-6-gardens`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), for example `feat: add the garden list`.
- Pull requests are merged with a merge commit, so the history keeps every small commit.
