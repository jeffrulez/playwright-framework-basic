# Playwright Framework

A starter shell for Playwright + TypeScript UI test suites. Clone it, point `BASE_URL` at your app, and replace the SauceDemo example features with your own.

## Features at a glance

- **Page Object Model** with a shared `BasePage` and one folder per feature.
- **Typed fixtures**: page objects are injected into tests (`async ({ loginPage }) => ...`); every feature's fixtures merge into one `test`.
- **Log in once**: a `setup` project logs in and saves the session; every test reuses it through `storageState`.
- **Video recording of every test**, plus screenshots on failure and traces on retry, all attached to the HTML report.
- **Environment config** through `.env` locally and GitHub secrets/variables in CI, with safe defaults.
- **Tags** (`@smoke`) to run subsets.
- **Parallel by default**, with sharding and a merged HTML report in CI.
- **Lint rules that enforce Playwright best practices** (no sleeps, no `force`, web-first assertions, every call awaited) and a strict type check, both gating CI.
- **Path aliases**: `@core/*`, `@features/*`, `@fixtures`.

## Requirements

- Node.js LTS (CI uses `lts/*`)
- npm

## Quick start

```bash
npm ci
npx playwright install --with-deps chromium
cp .env.example .env   # then edit
npm test
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm test` | Run everything (headless) |
| `npm run test:headed` | Run with a visible browser |
| `npm run test:smoke` | Run only tests tagged `@smoke` |
| `npm run test:ui` | Open Playwright's UI mode (watch, time-travel, pick tests) |
| `npm run test:debug` | Run with the Playwright Inspector, stepping through each action |
| `npm run report` | Serve the last HTML report at http://localhost:9323 |
| `npm run codegen` | Record actions in a browser and generate test code (`npm run codegen -- <url>`) |
| `npm run typecheck` | Type-check the whole project |
| `npm run lint` | Lint, including the Playwright best-practice rules below |
| `npm run lint:fix` | Lint and auto-fix what it can |

Any Playwright CLI flag can be passed after `--`, for example:

```bash
npm test -- -g "cart badge"            # run tests whose title matches
npm test -- tests/auth                 # run one folder or file
npm test -- --headed -g "cart badge"   # one test, visible browser
npm test -- --repeat-each=5            # check a test for flakiness
```

## Configuration

### Environment variables

Copy `.env.example` to `.env` (git-ignored). Values are read in `src/core/env.ts`; empty or unset values fall back to the SauceDemo defaults.

| Variable | Purpose | Default |
| --- | --- | --- |
| `BASE_URL` | App under test; page objects use paths relative to it | `https://www.saucedemo.com` |
| `APP_USERNAME` | Login user for the `setup` project | `standard_user` |
| `APP_PASSWORD` | Login password | `secret_sauce` |
| `CI` | Set by CI; switches on CI behavior (see below) | unset |

### Playwright settings (`playwright.config.ts`)

| Setting | Local | CI |
| --- | --- | --- |
| Test timeout | 30 s | 30 s |
| `expect` timeout | 5 s | 5 s |
| Action timeout | 10 s | 10 s |
| Retries | 0 | 2 |
| Workers | half the CPU cores | half the CPU cores |
| `test.only` | allowed | fails the run (`forbidOnly`) |
| Reporters | `list` + `html` | `blob` + `github` (merged to HTML) |
| Test id attribute | `data-test` | `data-test` |

Browsers: only `chromium` is enabled. Firefox and WebKit projects are in the config, commented out. To enable one, uncomment it and add the browser to the `playwright install` step in CI.

## Recording, screenshots and traces

| Artifact | When | Where |
| --- | --- | --- |
| Video (1280×720 `.webm`) | Every test, pass or fail | `test-results/<test>/video.webm` and the HTML report |
| Screenshot | Only on failure | `test-results/<test>/` and the HTML report |
| Trace | On the first retry (so in CI, where retries are on) | `test-results/<test>/trace.zip` and the HTML report |

To watch the videos, run `npm run report`, open a test and scroll to **Videos**. View the report through that served URL in Chrome, Edge or Firefox: opening `playwright-report/index.html` directly as a file, or in VS Code's built-in preview, won't play the videos.

`test-results/` is wiped at the start of each run; `playwright-report/` is overwritten. Both are git-ignored.

To change what's recorded, edit `use` in `playwright.config.ts`: `video` accepts `'on'`, `'off'`, `'retain-on-failure'` or `'on-first-retry'`. To record a trace on every local run without changing the config: `npm test -- --trace on`.

## Layout

```
src/
  core/                  Shared, app-agnostic code
    BasePage.ts            Base class: `path` + `goto()` + `title()`
    env.ts                 Typed env vars with defaults
  features/<feature>/    One folder per feature: page objects, fixtures, test data
    auth/                  LoginPage, users, storageState (AUTH_FILE, LOGGED_OUT)
    inventory/             InventoryPage
  fixtures.ts            Merges every feature's fixtures into the one `test`
tests/
  auth.setup.ts          Logs in once and saves the session
  <feature>/*.spec.ts    Specs, grouped by feature
.github/workflows/       CI pipeline
eslint.config.mjs        Lint rules
```

Import through the path aliases rather than relative paths: `@core/*`, `@features/*`, `@fixtures`.

### Adding a feature

1. Create `src/features/<name>/` with a page object extending `BasePage` (set `path`) and a `fixtures.ts` exporting `<name>Test`.
2. Add `<name>Test` to `mergeTests(...)` in `src/fixtures.ts`.
3. Write specs in `tests/<name>/`, importing `test` and `expect` from `@fixtures`.

Example spec:

```ts
import { test, expect } from '@fixtures';

test('adding an item updates the cart badge', async ({ inventoryPage }) => {
  await inventoryPage.goto();
  await inventoryPage.addToCart('Sauce Labs Backpack');
  await expect(inventoryPage.cartBadge).toHaveText('1');
});
```

### Test data

Keep a feature's test data next to it, e.g. `src/features/auth/users.ts` (standard, locked and invalid users). Credentials for the real user come from `env`, never hard-coded.

### Tags

Add a tag to the test title (`'shows products @smoke'`) and run it with `npm run test:smoke`, or any tag with `npm test -- --grep @tag`.

## Authentication

- The `setup` project (`tests/auth.setup.ts`) logs in once and saves cookies and storage to `playwright/.auth/user.json` (git-ignored).
- The `chromium` project depends on `setup` and loads that state, so every test starts logged in. Running any test runs `setup` first.
- Tests that must start logged out call `test.use({ storageState: LOGGED_OUT })` (see `tests/auth/login.spec.ts`).
- Prefer an API over the UI for login and data seeding. See the comment in `tests/auth.setup.ts`.

## Conventions

### Architecture
- Page objects hold locators and actions. Assertions stay in the specs.
- Use fixtures for setup, not `beforeEach`. Page fixtures only construct the page object; each test calls `goto()` itself, so it's clear where the test starts.

### Locators and assertions
- Choose locators in this order: `getByRole` → `getByLabel` → `getByPlaceholder` / `getByText` → `getByTestId`. Use a test id only when there is no accessible option, and add a comment saying why.
- Use web-first assertions (`await expect(locator).toBeVisible()`), which retry until the timeout. Don't assert on values you read once (`expect(await locator.isVisible()).toBe(true)`), because they don't retry.
- Never use `page.waitForTimeout()`. Wait for a state with an assertion instead.

### Lint rules
`npm run lint` (`eslint.config.mjs`) applies to `tests/` and `src/`, including page objects. These are errors, and CI fails on any of them:

- no `waitForTimeout`, `waitForSelector`, `networkidle`, `{ force: true }` or element handles
- web-first assertions only
- every Playwright call awaited, and no floating promises anywhere
- no `test.only`

`test.skip` is a warning.

TypeScript is pinned to 6.0.x because `typescript-eslint` does not support 7 yet. Upgrade once it does.

### State and isolation
- Every test must pass on its own and in any order. Don't share state between tests.
- `fullyParallel` is on, so tests in the same file also run in parallel.

## CI (GitHub Actions)

`.github/workflows/playwright.yml` runs on every push and pull request to `main`:

1. `npm ci`, then `npm run typecheck` and `npm run lint`. Either one failing stops the run.
2. Installs only Chromium, then runs the suite split across 2 shards. Raise `shardTotal` and extend `shardIndex` as the suite grows.
3. A `merge-reports` job combines the shards into one HTML report, including videos, screenshots and traces.
4. Download the `playwright-report` artifact (kept 14 days) from the workflow run, unzip it, and run `npx playwright show-report <folder>` to view it.

Set these in the GitHub repo settings:

| Name | Type |
| --- | --- |
| `BASE_URL` | Repository variable |
| `APP_USERNAME` | Repository secret |
| `APP_PASSWORD` | Repository secret |

If they're unset, the run falls back to the SauceDemo defaults.
