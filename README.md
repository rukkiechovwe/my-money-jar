# Expense tracker

An open source personal budget and expense tracker.

- **Track everyday spending:** record expenses and income month by month, with or without a budget
- **Plan with budgets:** a budget for a month or an occasion, with its own income, expenses and chart
- Income is either **regular** (salary, monthly) or **one-off**
- Expenses by category, with a spending-by-category chart
- Flags budgets that are close to (90%+) or over their limit
- Works on phones and desktop

## How it fits together

There is one kind of expense and one kind of income. Each can **optionally be linked to a budget**.

| | Normal tracking | Budget |
|---|---|---|
| What it is | Everything you record, month by month | A plan with a name and dates (a month, a trip, a wedding...) |
| Where you see it | **Transactions** page, filtered by month, budget and category | The budget's page: only the entries linked to it |
| Totals | Income, spent and balance for the month | Income, spent and what is left, with near-limit and overspent flags |

- An entry can only be linked to a budget whose dates include the entry's date.
- Linking is always explicit: a monthly budget does not pick up expenses on its own, so overlapping budgets never double count.
- Deleting a budget asks whether to keep its income and expenses (they become normal entries) or delete them too.
- Duplicating a budget copies its regular income, not its one-off income or expenses.

**Stack:** Next.js 14 (app router), React Query, Tailwind CSS, Neon Postgres, Drizzle ORM, Better Auth (email and password), Zod, Vitest.

Money is stored and handled as **whole naira** (integers). Decimal amounts are rejected everywhere.

## Requirements

- Node.js 18.18 or newer
- A free [Neon](https://neon.tech) account

## Setup

### Fastest route: the Neon CLI

```bash
npm i -g neon@latest
neon login
neon init        # link a Neon project; creates neon.ts and .neon
neon deploy      # applies neon.ts and writes DATABASE_URL and DATABASE_URL_UNPOOLED to .env.local
```

Then add `BETTER_AUTH_SECRET` (`openssl rand -base64 32`) and `BETTER_AUTH_URL=http://localhost:3000` to `.env.local`, and continue at step 3 below.

The app uses its own Better Auth on your Neon Postgres. `neon.ts` may also enable Neon Auth (managed Better Auth) on the branch; the app does not use it, because its SDK needs Next.js 16 and this app runs Next.js 14.

### 1. Create a Neon project

1. Sign in to the [Neon console](https://console.neon.tech) and create a project.
2. On the project dashboard, click **Connect**.
3. Copy the connection string **with connection pooling turned on**. Its host contains `-pooler`. This is `DATABASE_URL`.
4. Turn connection pooling **off** and copy that string too. This is `DATABASE_URL_UNPOOLED`, which migrations use.

### 2. Set environment variables

```bash
cp .env.example .env
```

Fill in `.env`:

| Variable | What to put |
|---|---|
| `DATABASE_URL` | Pooled Neon connection string |
| `DATABASE_URL_UNPOOLED` | Direct (unpooled) Neon connection string |
| `BETTER_AUTH_SECRET` | A random value of at least 32 characters. Generate one with `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | The app's URL, `http://localhost:3000` for local development |
| `SEED_DEMO_EMAIL` | Email for the demo account (default `demo@example.com`) |
| `SEED_DEMO_PASSWORD` | Password for the demo account, 8 or more characters |

`.env` is gitignored. Never commit it.

> **Note:** Next.js gives `.env.local` priority over `.env`, so a value set in both comes from `.env.local`.

### 3. Create the tables

```bash
npm run db:migrate
```

### 4. Add the demo account (optional)

```bash
npm run db:seed
```

This creates the account from `SEED_DEMO_EMAIL` and `SEED_DEMO_PASSWORD` with two budgets, some everyday entries with no budget, 4 incomes and 15 expenses. Dates are relative to the day you run it. Running it again does nothing; to delete the demo account and create it again:

```bash
npm run db:seed -- --reset
```

### 5. Start the app

```bash
npm run dev
```

Open http://localhost:3000 and sign in with the demo account, or create your own account.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run dev:turbo` | Start the development server with Turbopack (faster page compiles) |
| `npm run build` | Production build (includes type checks) |
| `npm start` | Serve the production build |
| `npm test` | Run the Vitest tests once |
| `npm run test:watch` | Run tests as files change |
| `npm run db:generate` | Create a new migration after changing `src/server/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to the database |
| `npm run db:check` | Check the migration files are consistent |
| `npm run db:studio` | Browse the database in Drizzle Studio |
| `npm run db:seed` | Create the demo account and sample data |
| `npm run user:reset-password` | Set a new password for an account (asks in the terminal) |

## Project structure

```
drizzle/                 SQL migrations (commit these)
scripts/seed.ts          Demo data command
scripts/reset-password.ts  Set a new password for a locked-out account
src/
  app/                   Routes only (pages, layouts, API routes)
    (auth)/              Login and terms pages
    (app)/               Signed-in pages: home, transactions, budgets, budget details, settings, analytics, reports
    api/auth/            Better Auth endpoints
    api/v1/              JSON API used by the UI
  features/              Code for one area of the app: components/, hooks/, and its API calls or store
    auth/                Login, sign-up, password change, signed-in user store
    budgets/             Budget list and table, create and delete dialogs, budget hooks
    entries/             Expenses and income: lists, forms, period picker, amount cards
    categories/          Category forms, picker and hooks
    analytics/           Store and helpers used by the Analytics pages
  components/
    ui/                  Generic building blocks: buttons, inputs, drawers, modals, loaders
    layout/              Header, side and bottom navigation, page wrapper
    charts/              Spending chart
  lib/
    api-client.ts        Axios instance for /api/v1
    query-client.tsx     React Query setup
    format.ts            Money, dates and periods
    budget-math.ts       Totals, overspend rules and percentages (with tests)
    auth-client.ts       Better Auth browser client
  types/                 Shared TypeScript types
  server/
    auth.ts              Better Auth configuration
    db/                  Drizzle schema and Neon connection
    data/                Database queries, always scoped to the signed-in user
    http.ts              Response format, session check, request validation
    validation.ts        Zod schemas for every request
  middleware.ts          Redirects between signed-in and signed-out pages
```

Feature code can import from `components/`, `lib/` and `types/`. `lib/`, `types/` and `components/ui/` never import from `features/`. The one exception is `components/layout/`, which reads the signed-in user from `features/auth`.

## How the API works

- Every `/api/v1` route checks the Better Auth session first and returns `401` without one.
- The user is always taken from the session cookie, never from the request. Every query is filtered by that user, so another user's records return `404`.
- Request bodies, query strings and ids are validated with Zod. Invalid input returns `400` with a list of field errors.
- Responses use one format: `{ success, message, code, returnStatus, data }`.
- `from` and `to` (YYYY-MM-DD) must be sent together, `from` must not be after `to`, and they can't be combined with `month`.
- Main routes:

| Route | What it does |
|---|---|
| `GET, POST /api/v1/expenses` | List (filters: `month=YYYY-MM` or a `from`/`to` date range, `budgetId` or `budgetId=none`, `categoryId`) and add |
| `PATCH, DELETE /api/v1/expenses/:id` | Edit (`budgetId: null` takes it out of its budget) and delete |
| `GET, POST /api/v1/incomes` | List (filters: `month` or `from`/`to`, `budgetId`) and add. `frequency` is `regular` (default) or `one_off` |
| `PATCH, DELETE /api/v1/incomes/:id` | Edit and delete |
| `GET /api/v1/expenses/distribution` | Spending by category, same filters |
| `GET /api/v1/summary` | Income, spent and balance, same filters |
| `GET, POST /api/v1/budgets` | List and create budgets |
| `GET, PATCH, DELETE /api/v1/budgets/:id` | Details, edit, delete (`?keepEntries=true` by default, or `false`) |
| `POST /api/v1/budgets/:id/duplicate` | Copy a budget with its regular income |
- Sessions are httpOnly cookies. Data routes accept JSON bodies only.

## Tests

```bash
npm test
```

The calculations in `src/lib/budget-math.ts` (totals, the near-limit and overspent rules, percentages, the budget date-range rule and month ranges) are covered by Vitest tests.
