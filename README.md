# OpenISave 2.0

A local-first, multi-currency personal finance manager with CNY-based consolidated
reporting, purpose-based bank account management, physical asset tracking, savings
goals, budgeting and auditable financial history.

Everything lives on your own machine, in a **SQLCipher-encrypted database** whose
key is kept in Windows Credential Manager. Outbound requests fetch exchange rates
(currency codes only), public update information and signed app update packages.
Ledger data, account details and encryption keys stay on this computer.

## What's new in 2.5.1

- Select expenses and transfers across pages in Transactions, then choose Add to event
  or Remove from event. Changing filters clears the selection. Each batch accepts up
  to 500 rows and keeps categories, payment amounts and reimbursement status intact.
- Overview and Reports show each event once alongside ordinary spending categories.
  Click an event to see its category breakdown for the month. Transfers and reimbursed
  expenses stay searchable without increasing spending.
- Restored the account artwork for HSBC, Bank of China, China Merchants Bank, Monzo,
  WeChat Pay and Alipay. The images ship with the app and work offline.

## What's new in 2.5.0

- Open Loans & repayments → Lent to lend money, collect principal in instalments
  and expand each row for its history. Use the generated asset account only
  for this loan. Record interest separately as income.
- Add an event name when entering or editing expenses. Reuse the exact name
  across categories and dates. Select the event in Transactions to see totals
  in CNY and mark or undo reimbursement across the whole event.
- The Reimbursed checkbox works on individual expenses too. It removes the
  expense from spending reports and budgets while preserving the original
  payment. The flag alone does not credit a bank account.

## What's new in 2.4.8

- **Distinctive account cards:** the Accounts page now uses card-shaped designs
  inspired by bank cards and digital-wallet colours. HSBC, Bank of China,
  China Merchants Bank, Monzo, WeChat Pay and Alipay each have their own look.
- Housing provident funds, savings, loans and other accounts get their own
  account-type or fallback designs. Account actions, balances and net-worth
  settings work as before. The update makes no changes to ledger data or schema.

## What's new in 2.4.7

- **Cumulative cash flow:** Reports now shows a separate trend chart alongside
  the existing monthly income, expense and net figures. Select a report month to
  see the twelve months ending there, and expand the chart's monthly values for
  exact amounts.
- Each point is all recorded income minus expenses through that month, including
  transactions before the chart's visible range. It uses each transaction's
  saved exchange rate and excludes opening balances and transfers, so it is not
  an account balance or net worth.

## What's new in 2.4.6

- **Provident Fund income:** new ledgers and existing ledgers without an equivalent
  income category get a Provident Fund category. Existing matching categories,
  including Chinese names and archived categories, keep their history and state.
- If Salary is recorded as the net amount paid into a bank account, record the
  employee and employer contributions as Provident Fund income into a provident
  fund account. This income is included in income and savings-rate reports even
  though the fund may not be freely spendable.
- For a fixed-term investment, use an investment account and transfer the principal
  from the bank. When proceeds arrive, record the actual gain as Investment Income
  (or Interest for a fixed deposit), then transfer the proceeds back. Transfers
  do not count as income or spending. A loss entered as an expense is included in
  the existing spending and overall budget totals. The app does not automatically
  track valuations or maturity dates.

## What's new in 2.4.5

- **Loans & repayments:** a dedicated page tracks each debt, records repayments
  from a chosen account and lists repayment transfers. Existing debt accounts
  can be attached to a liability without changing their balances.
- **Earlier loan deposits:** for an eligible debt recorded as an opening balance,
  correct a missing deposit into a selected same-currency account without
  increasing the debt again. The confirmation and stored correction prevent
  accidental duplicate backfills; voiding the correction reverses the credit.
- **Flexible budgets:** allocate an expense over 1 to 36 months, starting in the
  payment month or another selected month. Quarterly rent can span three months.
  Cash-flow reporting and account balances retain the original payment date and
  amount; allocated base-currency minor units sum exactly to the frozen amount.
- An additive database migration runs after the application's normal encrypted
  pre-migration backup. Existing transactions are not automatically allocated.

## What's new in 2.4.4

- Record a new loan deposit into an account of the same currency as a transfer.
  For an already partly repaid debt, continue to record it as an existing debt;
  record repayments separately after a new deposit.
- Added Refund and Second-hand sales income categories.
- Improved the Reports expense chart layout for narrower cards.

This release does not yet add a way to post the deposit for a previously
recorded loan, a separate repayment progress page, or monthly allocation of
quarterly rent. Existing loan balances are not automatically changed.

## What's new in 2.4.3

- **One-click updates:** Settings → App updates → Update now downloads a signed
  update, verifies it, then installs and reopens OpenISave automatically.
- **Visible progress and retry:** downloading, verification and installation
  have explicit states; a failed download or invalid signature leaves the
  installed version unchanged and offers a retry.
- **No browser detour:** version checks use the release's static update manifest
  instead of GitHub's rate-limited release API. Financial data stays local.

2.4.1 and 2.4.2 need one final normal installation to gain this feature. After
installing 2.4.3, future signed releases can be installed inside the app.
There are no schema or ledger calculation changes in 2.4.3.
Validation and future release signing are documented in
[the 2.4.3 implementation report](docs/V2_4_3_IMPLEMENTATION_STATUS.md).

## What's new in 2.4.2

- **New app icon:** abstract layered clouds with a soft sunset gradient,
  an organic curved base and gentle transitions between the cloud volumes.
  The same icon appears in the app, Windows shortcuts and the installer.
- **Warm light theme:** ivory surfaces, rose actions and selection, and an
  apricot-to-mauve overview panel inspired by the new icon. Charts, forms and
  navigation use the same palette; the dark theme retains its existing colours.

2.4.2 updates the icon and light-theme colours; it adds no database migration.

## What's new in 2.4.1

- **Update notifications:** the Windows app checks GitHub releases daily in the
  background. Settings includes **Check for updates**, release notes and a link
  to the Windows download page. You decide when to download and install; skipping
  one version does not hide the next. Network failures never block the ledger.

- **Frequently used accounts first**: transaction entry groups accounts by
  currency and ranks both currencies and accounts by recorded usage. Income
  and expense each have their own order and default account.
- **Parent category overview**: the Overview donuts show parent totals. Click
  a sector or a legend row to see its child categories, with the same parent
  colour and different textures. Use **All categories** to return.
- **Create your own parents**: Categories → New category lets you choose a
  top-level parent or a child. A child can use an existing parent or create a
  new parent in the same save.

This build also includes 2.4.0's overall monthly budget with optional category
budgets. 2.4.1 adds no database migration. Validation and local installer details
are in [the 2.4.1 implementation report](docs/V2_4_1_IMPLEMENTATION_STATUS.md).

## What's new in 2.3.0

- **Light, Dark and System themes**: Settings → Appearance, or the theme
  switch at the bottom of the sidebar. System follows Windows as it changes.
  The choice is a display preference stored with the app, not in your data.
- **A calmer, clearer interface**: a single net worth summary at the top of
  the Overview, flatter panels, refined controls and tables, and charts and the
  activity heatmap tuned for both themes.
- **Personalised account cards**: each account gets a quiet colour, texture
  and monogram inspired by its bank or account type (no bank logos are used).
- **Milestone savings goals**: progress tracks with 25 / 50 / 75 / 100%
  milestones, a goal icon, short progress notes and a per-account breakdown.

2.3.0 changes only the interface. There are no database changes and nothing
about how your finances are calculated has changed.

## What's new in 2.2.0

- **Recurring Transactions** — review-first or automatic schedules for salary,
  rent, bills and subscriptions, with an Upcoming card on the Overview.
- **WeChat Pay statement import** — local, all-or-nothing import of the `.xlsx`
  export with account mapping, duplicate protection and review.
- **Deterministic categorisation rules** — explainable, editable rules; no AI.

2.2.0 adds database tables; on first launch the app takes its usual encrypted
safety backup and upgrades the vault automatically.

## Download

**Windows 10/11 (x64):** [Latest Release](https://github.com/jiangshan001/OpenISave2.0/releases/latest)

1. Download `OpenISave_<version>_x64-setup.exe` from the release page.
2. Run the installer. It installs for the current user, adds a Start menu
   shortcut, and offers a desktop shortcut.
3. Launch OpenISave from the Start menu or desktop.

The installer includes everything needed to use the app. You do **not** need to
install Python, Node.js, or Rust, and you do **not** need to run any PowerShell
commands. Those tools are only for developing or building the source code.
`SHA256SUMS.txt` on the release page lets you verify the installer download.

The app starts its own local data service, and stops it again when you close the
window. Upgrading or reinstalling never touches your data.

> **Financial data is NOT stored in the Git repository.** Your encrypted database,
> encrypted backups and logs live only in `%LOCALAPPDATA%\OpenISave2Data\` on your
> own computer (see [Where your data lives](#where-your-data-lives)). Neither the
> source code, the installer nor the source package contains any financial data.

## First run

The database starts empty — no sample accounts, balances or transactions.

1. Open **Accounts** and add the accounts you actually use, with their real
   opening balances.
2. Open **Settings** and press **Refresh** once so exchange rates are cached.
3. Record income and expenses under **Transactions**; use **Transfer** to move
   money between your own accounts.
4. Optionally add **Assets** you own, a savings **Goal**, and a monthly **Budget**.
5. Open **Settings → Data & Security** and **Export Recovery Key**. Keep it
   somewhere safe and offline: it is the only way to open your data if Windows
   Credential Manager is ever lost (new PC, reinstalled Windows).

Upgrading from 2.0.x: on first launch, 2.1 encrypts your existing data
automatically, verifies every record, and leaves the old unencrypted files in
place as a rollback until you remove them from **Data & Security**.

---

## What it does

- **Accounts** — bank, cash, e-wallet, savings, credit card, loan and asset
  accounts, each in its own currency with an opening balance and a purpose.
- **Transactions** — income, expenses and account-to-account transfers, with
  hierarchical categories, filtering and a full history.
- **Recurring Transactions** — salary, rent, council tax, broadband and
  subscriptions on a weekly, monthly or yearly schedule (every *n* periods,
  optional end date, correct month-end/February/leap-year handling). Each rule
  is either **Review first** (the default: it shows up as due on the Overview
  and you press *Create*) or **Automatic**. Rules can be paused, resumed and
  archived, and one scheduled date can never produce two transactions.
- **WeChat Pay statement import** — Transactions → Import → *WeChat Pay
  Statement*. Choose the `.xlsx` exported from WeChat; it is parsed on this
  computer only (never uploaded, never stored), then you map each payment
  method (零钱, a bank card…) to an account, review the proposed categories and
  confirm. Nothing is written until you confirm, and the import is all-or-nothing.
  Rows already imported are recognised by their WeChat transaction number and
  never imported twice, even from overlapping statements. Each row keeps the
  **date printed on the statement** (China time, Asia/Shanghai): a 01:30
  purchase on 12 Sep stays on 12 Sep in budgets, reports and the heatmap even
  if this computer is on UK time. A row you don't want can be **skipped for
  this import** (it comes back next time) or **ignored permanently** (it is
  marked Ignored in every later statement; restore it under *Ignored items* on
  the import page).
- **Deterministic categorisation rules** — imports are classified by explainable
  rules (your own first, then built-ins such as *merchant is “ROOFOODS LTD” →
  Food › Delivery*). Every result says which rule filed it. When you correct a
  row you can tick *Remember this rule*; manage rules under Categories →
  *Auto-categorisation rules*. Anything ambiguous — a transfer to a person, a
  refund, 充值/提现/零钱通 moves that cannot be matched to two of your accounts —
  goes to **Needs review** instead of being guessed.
  **No AI is required** (or used) for statement parsing or classification.
- **Assets** — the things you own, with purchase price, valuation history, days
  held, cost per day, and effective cost per day once sold. Only stores of
  wealth (property, investment assets) count towards net worth; personal
  possessions such as electronics, vehicles and furniture stay fully tracked but
  are shown separately as a reference value.
- **Liabilities** — loans and instalment financing, optionally linked to the
  asset they paid for, with a single authoritative outstanding balance.
- **Goals** — savings targets that aggregate several accounts across currencies.
- **Budget** — a simple overall monthly budget with optional category budgets;
  actual spending comes from the ledger (available in the development checkout).
- **Categories** — a full manager for the expense and income trees.
- **Reports** — a monthly report with cash flow, category breakdowns, account
  movement, budget variance and goal progress.
- **Multi-currency** — balances stay in their native currency; consolidated
  figures are reported in CNY. Each transaction freezes the exchange rate it was
  recorded with, so past months never change.

---

## Where your data lives

```text
%LOCALAPPDATA%\OpenISave2Data\
├── vault\finance.db      SQLCipher-encrypted database (AES-256)
├── backups\              encrypted backups: 7 daily, 4 weekly, 12 monthly,
│                         manual, and a safety copy before migrations/restores
├── config\storage.json   non-secret metadata (never a key)
├── logs\openisave2.log   event log (never amounts or keys)
└── migration\            2.0 → 2.1 migration report
```

- The database key is a random 256-bit key stored in **Windows Credential
  Manager** (`OpenISave2/DatabaseEncryptionKey`). It is never written to disk,
  config files, `.env` or logs, and the web UI never sees it.
- Ordinary SQLite tools cannot open the database or any backup.
- **Settings → Data & Security** shows the encryption status, key storage,
  data location and last backup, and offers Back Up Now, Open Data Folder,
  Restore Backup and Export Recovery Key.
- Nothing is written inside the repository or the installation folder, so
  reinstalling or upgrading OpenISave never touches your data. The app applies
  its own schema migrations on startup, taking an encrypted backup first.

The full description — encryption, key storage, backups, recovery, restore,
migration from 2.0, reinstalling and moving to a new PC — is in
[docs/SECURITY_AND_DATA_STORAGE.md](docs/SECURITY_AND_DATA_STORAGE.md).

To move your data to a new PC, copy `%LOCALAPPDATA%\OpenISave2Data\` across
before first starting OpenISave there, then unlock it with your recovery key.

---

## Developer setup

For future development and agent handoff, see
[`docs/DEVELOPMENT_HANDOFF.md`](docs/DEVELOPMENT_HANDOFF.md).

The architectural rules are in
[`docs/OPENISAVE2_PROJECT_ARCHITECTURE.md`](docs/OPENISAVE2_PROJECT_ARCHITECTURE.md).
See [`docs/V2_IMPLEMENTATION_STATUS.md`](docs/V2_IMPLEMENTATION_STATUS.md) for
what this version does and does not yet cover.

The repository contains source only. Dependencies, virtual environments and
build output (`node_modules/`, `.venv/`, `desktop/target/`, `dist/` …) are not
committed; the commands below recreate all of them.

### Quick start from a fresh clone

```bash
git clone https://github.com/jiangshan001/OpenISave2.0.git OpenISave2
```

Then, from inside the `OpenISave2` folder:

```bash
py -3.11 -m venv backend\.venv
```

```bash
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements-dev.txt
```

```bash
npm ci --prefix frontend
```

```bash
npm ci
```

These create the Python virtual environment and install the backend
dependencies (FastAPI, SQLAlchemy, Alembic, pytest, PyInstaller), the frontend
dependencies, and the Tauri CLI used to build the desktop app.
`scripts\start_backend.ps1` also creates the virtual environment on first run.

### Requirements

| Tool           | Version                                            |
| -------------- | -------------------------------------------------- |
| Python         | 3.11 or newer (built and tested on 3.11)            |
| Node           | 20 or newer (tested on 24)                          |
| Rust           | 1.90 or newer — only needed to build the desktop app |
| MSVC build tools | Only needed to build the desktop app              |

Tauri prerequisites on Windows are Rust, the MSVC C++ build tools and the
WebView2 runtime (preinstalled on Windows 10/11). Rust and the build tools:

```bash
winget install Rustlang.Rustup
winget install Microsoft.VisualStudio.2022.BuildTools --override "--quiet --wait --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
```

### Browser development mode

Two terminals. This is the fastest loop for UI work.

> The backend opens the **real** encrypted vault in `%LOCALAPPDATA%\OpenISave2Data`
> (and migrates 2.0.x data on first start). For development, use a throwaway
> repo-local vault instead: set `$env:OPENISAVE_DEV_LOCAL_DATA = '1'` in the
> backend terminal first. Dev mode uses `backend\.localdata\` and its own
> Credential Manager entry, and never looks at real data.

```bash
powershell -ExecutionPolicy Bypass -File .\scripts\start_backend.ps1
```

```bash
powershell -ExecutionPolicy Bypass -File .\scripts\start_frontend.ps1
```

Then open http://127.0.0.1:5173.

| What              | Address                             |
| ----------------- | ----------------------------------- |
| The application   | http://127.0.0.1:5173               |
| API               | http://127.0.0.1:8756/api/v1        |
| API documentation | http://127.0.0.1:8756/docs          |
| Health check      | http://127.0.0.1:8756/api/v1/health |

The API binds to `127.0.0.1` only and is never exposed to your network.

Manual setup, if you prefer it:

```bash
cd backend && py -3.11 -m venv .venv && .venv\Scripts\Activate.ps1 && pip install -r requirements-dev.txt && python -m uvicorn app.main:app --host 127.0.0.1 --port 8756
```

```bash
cd frontend && npm install && npm run dev
```

### Desktop development mode

Start the backend as above, then:

```bash
powershell -ExecutionPolicy Bypass -File .\scripts\start_desktop_dev.ps1
```

This opens the real desktop window against the Vite dev server, so the UI still
hot-reloads. No sidecar is bundled in this mode.

---

## Building the installer

One command, from the project root:

```bash
powershell -ExecutionPolicy Bypass -File .\scripts\package_windows.ps1
```

It runs the quality gates, bundles the backend with PyInstaller, builds the
Tauri app and prints where the installer landed:

```text
desktop\target\release\bundle\nsis\OpenISave_2.0.0_x64-setup.exe
```

The installer is per-user (no administrator rights needed) and creates a Start
menu shortcut. A desktop shortcut is offered as a checkbox during installation.

Individual steps, if you need them:

```bash
powershell -ExecutionPolicy Bypass -File .\scripts\build_backend.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\build_desktop.ps1 -SkipBackend
```

Installers are published as **GitHub Release** assets, never committed. To
assemble the files for a release:

```bash
powershell -ExecutionPolicy Bypass -File .\scripts\package_release.ps1
```

It writes `release\OpenISave_<version>_x64-setup.exe`,
`release\OpenISave2-v<version>-source.zip` (exactly the files Git would commit)
and `release\SHA256SUMS.txt`. The `release/` folder is git-ignored.

### App icon

`logo.png` is the single source for every application icon. After changing it,
regenerate `desktop/icons/` with the official Tauri command and rebuild:

```bash
npx tauri icon logo.png -o desktop/icons
```

(The `android/` and `ios/` folders it also creates are not used by this
Windows-only app and can be deleted.) The in-app logo,
`frontend/src/assets/logo.png`, is a copy of `desktop/icons/128x128@2x.png`, so
copy it again after regenerating.

### Cleaning build output

A full build leaves about 3 GB of regenerable output, mostly Rust's
`desktop/target/`. To reclaim it:

```bash
powershell -ExecutionPolicy Bypass -File .\scripts\clean_build_artifacts.ps1 -DryRun
powershell -ExecutionPolicy Bypass -File .\scripts\clean_build_artifacts.ps1
```

It removes only an explicit list of regenerable folders (`desktop/target`,
`node_modules`, `.venv`, PyInstaller `build`/`dist`, `__pycache__` …) and prints
the size before and after. It never touches source, migrations, docs, lockfiles,
icons or anything in `%LOCALAPPDATA%\OpenISave2Data` or `%LOCALAPPDATA%\OpenISave2`. See
[`docs/PROJECT_SIZE_AUDIT.md`](docs/PROJECT_SIZE_AUDIT.md).

---

## Checks

### Backend tests

```bash
cd backend
.venv\Scripts\python.exe -m pytest
```

Statement-import tests use synthetic workbooks built in memory
(`backend/tests/wechat_fixture.py`); no real statement is ever committed. To
validate the parser against a real export without copying it into the repo,
point the opt-in test at it:

```bash
set OPENISAVE_WECHAT_SAMPLE=C:\path	o\微信支付账单流水文件(...).xlsx
.venv\Scripts\python.exe -m pytest tests/test_wechat_parser.py -k real_statement
```

### Frontend

```bash
cd frontend
npm run typecheck
npm run lint
npm run test
npm run build
npm run check:size
```

`check:size` enforces the architecture's hard rule that no handwritten frontend
file exceeds 350 lines. It is also available as:

```bash
powershell -ExecutionPolicy Bypass -File .\scripts\check_frontend_size.ps1
```

---

## Exchange rates

Rates come from [Frankfurter](https://frankfurter.dev) (European Central Bank
reference data) and are cached locally, so the app keeps working offline.

When no rate is available OpenISave **refuses the conversion** rather than
assuming a rate of 1. Settings shows the freshness of every pair and lets you
enter a manual rate when you need one.

A transaction stores the rate it was created with, so a historical month's CNY
figures never move. Current net worth uses the latest available rate.

---

## Project layout

```text
OpenISave2/
├── backend/
│   ├── app/
│   │   ├── api/v1/        HTTP routes
│   │   ├── core/          config, money, enums, errors, logging
│   │   ├── db/            engine, session, seed data, startup migration
│   │   ├── models/        SQLAlchemy tables
│   │   ├── repositories/  database queries
│   │   ├── schemas/       Pydantic request/response models
│   │   ├── services/      financial rules and workflows
│   │   ├── importers/     statement parsers (StatementImporter; WeChat Pay)
│   │   └── providers/fx/  exchange rate providers
│   ├── alembic/           migrations
│   ├── openisave_server.spec  PyInstaller bundle definition
│   └── tests/
├── frontend/
│   └── src/
│       ├── api/           one module per resource
│       ├── app/           router, providers, theme
│       ├── components/    layout, charts, forms, shared UI
│       ├── features/      one folder per page
│       ├── hooks/         TanStack Query hooks
│       ├── types/         shared TypeScript types
│       └── utils/         money, dates, labels, forms
├── desktop/               Tauri shell (Rust) + app icons generated from logo.png
├── docs/                  architecture charter, status, audits
├── scripts/               PowerShell helpers (dev, build, package, clean)
└── logo.png               canonical app logo
```

The React app never talks to the database. Every request goes
frontend → REST API → service layer → repository → SQLAlchemy → SQLite.

---

## Notes on correctness

- Money is stored as integer minor units (fen, pence) plus a currency code.
  Binary floats are never used for money; Python calculations use `Decimal`.
- Transfers are never counted as income or expense and never change net worth.
- Buying an asset is never counted as an expense. Whether net worth moves depends
  on the asset's classification: buying property converts cash into an asset
  that counts, so net worth is unchanged; buying an ¥18,000 laptop (a personal
  possession) lowers net worth by ¥18,000. The classification comes from the
  asset category's default and can be overridden per asset; changing it never
  alters ledger history.
- Outstanding debt has exactly one home: the liability account's balance.
- Net worth is calculated in exactly one place (`NetWorthService`).
- Deleting a transaction voids it: the record stays for auditability.
- A category in use is archived, never deleted, so history keeps rendering.
- Recurring and imported transactions are written by the same LedgerService as
  hand-entered ones, so balances, frozen FX, budgets and reports treat them
  identically. `UNIQUE(rule, scheduled date)` and `UNIQUE(source, external
  transaction id)` are enforced by the database, not just the UI.
- Savings goals label money that already exists; they never duplicate it, even
  when one account funds several goals.
