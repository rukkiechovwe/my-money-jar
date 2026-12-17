# My Money Jar

An open source personal budget and expense tracker: plan budgets, record income and expenses, and see where your money goes.

- **Track everyday spending:** record expenses and income, with or without a budget
- **Plan with budgets:** a budget for a month or an occasion (a trip, a wedding...), with its own income and expenses
- **Pick any dates:** a calendar with shortcuts (this month, last month, last 30 days, last 3 months, this year) on Home, Transactions and each budget
- **Analysis tab** on Transactions and on each budget: safe to spend per day, projected total, pace, spending over time, spending by category and biggest expenses
- Income is either **regular** (salary, monthly) or **one-off**
- Flags budgets that are close to (90%+) or over their limit
- Budget **⋯ menu** to edit, duplicate or delete; deleting an income or expense asks first
- Show/hide button on every password field
- Clear messages when the network is down or a request times out
- Works on phones (bottom navigation) and desktop (side navigation)

Planned features are listed in [`todo.txt`](todo.txt).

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
| `BETTER_AUTH_URL` | The app's URL, `http://localhost:3000` for local development. It must match the address you open exactly, including the port, or sign-in fails with `403` |
| `SEED_DEMO_EMAIL` | Email for the demo account (default `demo@example.com`) |
| `SEED_DEMO_PASSWORD` | Password for the demo account, 8 or more characters |

`.env` is gitignored. Never commit it.

**Which values are secret:** `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and `BETTER_AUTH_SECRET`. Anyone with a database URL can read and change every account's data; anyone with the auth secret can sign in as any user. If one leaks, replace it (reset the Neon password, or generate a new secret). Never give a secret a name starting with `NEXT_PUBLIC_`: those are sent to the browser.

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

If port 3000 is busy, Next.js picks another port (3001...). Sign-in then fails with `403` because the address no longer matches `BETTER_AUTH_URL`: stop the other server, or set `BETTER_AUTH_URL` to the new address.

### Locked out?

From a terminal on your own machine, run:

```bash
npm run user:reset-password
```

It asks for the account's email and a new password (hidden as you type) and signs that account out everywhere.

## Deploying to Vercel

1. Import the GitHub repository in Vercel. The defaults work (`npm run build`, Next.js).
2. In **Settings > Environment Variables**, add:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Pooled Neon connection string (mark as Sensitive) |
| `BETTER_AUTH_SECRET` | Random value, 32+ characters (mark as Sensitive) |
| `BETTER_AUTH_URL` | The site's address, e.g. `https://your-app.vercel.app`, no trailing slash |

3. Do not set `NEXT_PUBLIC_API_BASE_URL`; the app calls its own `/api/v1`.
4. Redeploy after changing variables. Run `npm run db:migrate` from your machine when the schema changes (migrations are not run on deploy).

`render.yaml` is left over from an earlier Render setup and is not used by Vercel.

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
todo.txt                 Planned features
src/
  app/                   Routes only (pages, layouts, API routes)
    (auth)/              Login and terms pages
    (app)/               Signed-in pages: home, transactions, budgets, budget details, settings, analytics, reports
    api/auth/            Better Auth endpoints
    api/v1/              JSON API used by the UI
  features/              Code for one area of the app: components/, hooks/, and its API calls or store
    auth/                Login, sign-up, password change, signed-in user store
    budgets/             Budget list and table, ⋯ menu, create and delete dialogs, budget hooks
    entries/             Expenses and income: lists, forms, period picker, totals, Analysis tab
    categories/          Category forms, picker and hooks
    analytics/           Store and helpers used by the Analytics pages
  components/
    ui/                  Generic building blocks: buttons, inputs (with show/hide for passwords), drawers, modals, confirm dialog, loaders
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
    auth.ts              Better Auth configuration (sign-in and sessions)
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
| `GET /api/v1/budgets/:id/insights` | Analysis for a budget (optional `month` or `from`/`to` inside its dates, and `today`) |
| `GET /api/v1/insights` | Analysis for any period (`month` or `from`/`to`, optional `budgetId`, `categoryId`, `today`) |
| `GET, POST /api/v1/budgets/category` | List and add categories |
| `PATCH, DELETE /api/v1/settings/budget-categories/:id` | Rename and delete a category (`409` if the name is taken or the category is in use) |
| `GET /api/v1/settings/profile` | The signed-in user's name and email |

Sign-up, sign-in, sign-out and password change are Better Auth routes under `/api/auth`.

Sessions are httpOnly cookies. Data routes accept JSON bodies only.

## Tests

```bash
npm test
```

The calculations in `src/lib/budget-math.ts` (totals, the near-limit and overspent rules, percentages, the budget date-range rule, month ranges, pace and projections, and the busiest weekday) are covered by Vitest tests.
