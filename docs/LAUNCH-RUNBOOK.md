# Big Wicks launch and rollback runbook

Prepared **2026-09-08**, baseline `1129cbf` (PR #18). Use with
[PRODUCTION-READINESS.md](PRODUCTION-READINESS.md). This is the **one authoritative
release sequence**, superseding older illustrative launch orders in project docs.

**Current verdict: A. CODE READY — BLOCKED ON CLIENT/PRODUCTION CONFIG.** Milestone
7B closed CODE-01 for the public pages at that time. Use the current
[SEO contract](SEO.md#public-routes-and-intent), [migration inventory](PRODUCTION-READINESS.md#8-database-and-migration-readiness)
and [role matrix](PRODUCTION-CONFIGURATION.md#database-roles). Production configuration,
bootstrap execution, client data and live smoke evidence remain outstanding. This
is not public-launch approval or permission to perform any production operation.
Milestone 7C (baseline `6f0d880`, merged PR #20) completes OPS-01 tooling and
disposable-database rehearsal with the separate `db:bootstrap` command below.
Nothing below was executed against a live service in 7A, 7B or 7C.

Milestone **7D**, baseline `7b4fa65` (merged PR #21), completes the
[Production configuration manifest](PRODUCTION-CONFIGURATION.md) and read-only
verification plan. That file is the authoritative target sheet; this runbook
remains the release sequence. Live targets, scopes, backups and owners are still
unverified. No live operation was executed in 7D. Before any write, close the
applicable target-sheet ledger entries; documentation completion is not approval.

## Operator rules and release record

Obtain separate authorization for the exact target, release window, deployment,
migrations/bootstrap/imports, DNS changes, approved test email/orders, availability
changes and invitation cohort. Permissions for one do not authorize another.
Do not merge/deploy/import/send automatically from reading this document.

Assign actual people to: release operator, Big Wicks data approver, DB/recovery
owner, Sanity owner, DNS/email owner and order/inquiry owner. Record who can stop
launch and who can approve resumption. Roles here are responsibilities, not
invented staff names. No unnamed/unowned critical step may pass.

Maintain a private launch ledger outside the public Git repository containing:

- Commit and lockfile checksum; deployment IDs and known-good rollback candidate.
- Exact local/target endpoint, provider project/team IDs, database/role and
  credential-presence evidence; keep only redacted conclusions in public docs.
- Approved production origin, Vercel project/environment, DB branch/database/role,
  Sanity project/dataset, exact tier ranks/names and credential-manager references.
- Client approvals, artifact checksums, availability matrix, customer/cohort ledger.
- Backup/restore-point IDs and rehearsal evidence; UTC start/end times, counts,
  redacted outputs, each operator/approver and pass/fail decisions.

Never paste passwords, API keys, DB URIs, raw tokens, full setup URLs, price lists
or customer messages into Git, screenshots for public review or build logs.
Private data stays in access-controlled encrypted storage; ignored local
`data/onboarding/` is a working directory, not a backup or access-control system.

Commands use repository npm scripts; Windows PowerShell may use `npm.cmd`.
Run commands **one at a time** and check exit code before proceeding. A shell
block is not a single automatically approved batch. Use a dedicated operator
checkout/process without developer `.env*` files. Inject exact intended secrets
from the secret manager into process env without echoing them. Prisma uses
DATABASE_URL; there is no DIRECT_URL override implemented here.

The placeholders `PROJECT`, `DATASET`, `REVIEWED_PLAN_HASH` and artifact names
below are **not real values**. Replace them only from signed target/artifact
records. Any unresolved placeholder is a STOP. Never insert a secret in a command
argument, shell history or shared terminal transcript.

Mutation labels: **LOCAL** = local files/checks only; **READ** = remote reads;
**WRITE** = remote data/configuration/deployment mutation; **MAIL** = irreversible
external message attempt. Do not run a WRITE/MAIL step during an audit-only task.

## Phase 0 — Approvals, code closure and rehearsal

Prerequisite: client/release owners identified; working branch contains all fixes
through PR #18; preserved resolved mapping custodian identified.

| Step / action | Mutation | Expected result and verification | STOP / recovery |
| --- | --- | --- | --- |
| 0.1 Verify the five fixed routes, eligible product pages and robots. Confirm Preview protection/noindex separately. | LOCAL checks; later merge/deploy separately approved | Run the focused checks below. Repeat against the approved public catalog and final domain in phase 4. | Wrong origin, all-site production noindex or private sitemap route: fix before release. Code revert affects code only. |
| 0.2 Obtain missing pricing/customer/availability/domain/recipient/public-copy decisions from readiness section 4. Agree complete or explicitly narrowed launch assortment/cohort. | None | Written independent tier prices, exact customer tiers and availability matrix; staff approves neutral/current currency wording or supplies final wording for a reviewed patch. | No implicit approval of 22 blank prices, empty Tier 1 catalog, fixture customer or guessed business fact. Hold dependent phases. |
| 0.3 Inventory and back up original resolved 302-product mapping, approved exclusions and W515B/W515BC resolution; compare artifact checksum with custodian's approved copy. | LOCAL private copy | 302 distinct existing UUIDv4 keys, 17 approved category names, all false, correct brand/packing, no Unit Cost; verified restore of the same mapping bytes. | Missing mapping or changed/blank keys: STOP. Retrieve original, never remap the raw workbook to regenerate keys. |
| 0.4 Check all seven migrations, restricted permissions and the 7C `db:bootstrap` tooling and its isolated rehearsal evidence. | LOCAL isolated test DB only | Run `node tests/security/run.mjs runtime-permissions` and review OPS-01 evidence from `node tests/bootstrap/run.mjs`, guarded dry-run/apply, concurrency/rollback and secret-output checks. Windows hidden-prompt smoke passed. | Production execution remains separately authorized, with confirmed target/ADMIN, backups, permissions and reviewed dry-run. Never improvise seed or repair partial state. |
| 0.5 Recheck release advisory inventory and candidate tests using the [F01 release checks](DEPENDENCY-SECURITY.md#release-checks). | LOCAL + public advisory READ | No reachable critical/high runtime regression; exact committed lock and Node 24.x candidate. | Stop on credible regression; bounded patch/recheck, never `npm audit fix --force`. |
| 0.6 Rehearse restore and first-day manual order/invitation recovery with isolated fictional data. | LOCAL or explicitly authorized isolated service | Named owners can recover artifacts/DB and reconcile saved orders without duplicate sends. | No tested restore or staff coverage: hold production writes/customer release. |

For an authorized release review, verify the source and current public advisories:

```text
git status --short
git fetch origin main
git rev-parse HEAD
git rev-parse origin/main
node tests/security/inspect.mjs dependencies
node tests/security/run.mjs lint
node tests/security/run.mjs typecheck
node tests/security/run.mjs unit tests/unit/onboarding.test.ts tests/unit/onboarding-cli.test.ts tests/unit/pricing.test.ts tests/unit/customer-import.test.ts tests/unit/account-tokens.test.ts tests/unit/catalog.test.ts
git diff --check
```

Run the focused local checks on isolated source copies:

```text
node tests/security/run.mjs runtime-permissions
node tests/security/run.mjs unit tests/unit/seo.test.ts tests/unit/public-catalog.test.ts tests/unit/bootstrap.test.ts
node tests/security/run.mjs lint
node tests/security/run.mjs typecheck
```

The permissions suite migrates and bootstraps a fresh loopback database with a
separate owner, applies the reviewed grants and tests application workflows and
denied operations using only the runtime login. For rendered acceptance,
`node tests/seo/verify.mjs` checks the five fixed routes in a local build with
`NEXT_PUBLIC_SITE_URL=https://www.example.test`. It copies no private environment
files and uses no private service credentials. Local font stubs and blocked external
embeds mean this does not approve production fonts/assets or real hosting behavior.

The isolated wrapper strips private env files, blocks external application traffic
and uses fictional configuration. The typecheck command generates Prisma and Next
types. These are not production smoke checks. Future application changes need
applicable production-build/browser checks; no need to repeat unrelated large
security suites for documentation-only changes. Ordinary `npm run build`
loads local environment and downloads fonts; run only in a deliberately configured
build context. Do not use a prior audit build with test preloads as a release artifact.

**Phase exit:** code acceptance gaps closed; target plan and essential inputs approved;
bootstrap/restore procedures rehearsed. Infrastructure planning can happen while
pricing is pending, but no dependent customer-release gate is waived by doing so.

## Phase 1 — Provision production infrastructure and isolate configuration

Prerequisite: phase 0 approvals for infrastructure, owners and exact target names.
Production catalog/prices remain absent and no real customer mail may run.

First complete the [7D live verification ledger](PRODUCTION-CONFIGURATION.md#unverified-live-items)
read-only: intended project/branch/domain/roles, Preview isolation and recovery
evidence. Unknown existence is not NOT PROVISIONED until verified. Record necessary
configuration changes for separate authorization; do not execute table steps merely
because this manifest exists. Migrate/bootstrap credentials stay outside Vercel.

| Step / action | Mutation | Expected result and verification | STOP / recovery |
| --- | --- | --- | --- |
| 1.1 In the intended DB provider console provision/select the approved Production branch/database. Establish restore window, backup location and restore access. | WRITE infrastructure | Target sheet matches console; independent from Preview, no Preview-derived users/data. Empty intended application schema before migration. | Wrong branch, unknown lineage or fixtures: STOP; provision a clean intended target, do not delete unexplained records. |
| 1.2 Configure least-privilege runtime PostgreSQL role/connection and separate migration/bootstrap operator capability. Require TLS and provider-compatible pooling. | WRITE grants/config | Runtime can perform required application reads/writes, not schema DDL; migration identity can apply schema. Verify network/TLS, max-five-per-process pool implications and transaction support. | No TLS verification, wrong role/database, pooling incompatibility: fix config. Keep privileged URI out of app scope. |
| 1.3 Select/create approved public-content production Sanity dataset in confirmed project; verify members/roles and full raw read scope. | WRITE infrastructure | Empty or independently reconciled dataset; correct project/dataset, no costs/prices/customer records. Exact dataset name comes from owner, not this document. | Unexpected documents/drafts/private fields: investigate before import; use isolated clean target if required. |
| 1.4 Configure Vercel **Production** scope with inventory values; record Preview/Development scopes separately. Keep all seed/import/test variables absent; operator tokens out of Vercel. | WRITE config | Correct DB, AUTH_SECRET, AUTH_URL, site origin and public Sanity pair; future builds use Production values. Compare secret references and redacted target identifiers, never values in ledger. | Any Preview/Production crossing or secret in NEXT_PUBLIC: stop and correct/rotate if exposed. |
| 1.5 Verify Preview isolation and protection. Keep Preview RESEND_API_KEY absent by default; test accounts must be internal/nonproduction only. | WRITE config if needed | No real customer recipients in Preview SQL; contact/order routing cannot substitute for account-recipient isolation. Verify Preview protection and noindex headers, including custom Preview domains. | An enabled real key plus real customer identities is a stop. No application recipient allowlist exists. |
| 1.6 Confirm sender/recipient ownership, Resend domain and SPF/DKIM/DMARC records, quotas, tracking policy and provider role access. Do not send yet. | WRITE provider/DNS only when authorized | Domain verified; authentication records validated, From addresses approved, CONTACT_TO_EMAIL and ORDER_TO_EMAIL confirmed, quota headroom recorded. | Unconfirmed recipient, sender verification failure or token-link rewriting risk: hold all mail. Restore prior records if change disrupts existing mail. |
| 1.7 Plan a protected Production candidate reachable only by approved staff until phase 10. Verify hosting can protect it through domain attachment. | READ planning / WRITE protection | Recorded deployment/route access policy, known safe previous public site and rollback method. | If protection cannot isolate unfinished release, do not switch public traffic early. There is no application maintenance switch. |

Production AUTH_URL and NEXT_PUBLIC_SITE_URL should already be the **approved final
HTTPS origin**, even before it resolves. Do not issue setup/reset links yet. The
runbook verifies/reapplies these after domain attachment; it does not use a Preview
URL as a temporary production email origin. Save known-good config before changes.

**Phase exit:** exact production targets and access established, environment scopes
signed off, recovery point available, no mail/campaign scheduled automatically.

## Phase 2 — Deliberate SQL migration and bootstrap

Prerequisite: production target/backup/grants verified; writes specifically
authorized; phase 0.4 reviewed provisioning procedure ready. No seed commands.

| Step / action | Mutation | Expected result and verification | STOP / recovery |
| --- | --- | --- | --- |
| 2.1 Take provider restore point/pre-migration backup. Inspect target in console and record database/schema/role identity without credentials. | READ + backup operation | Fresh restore-point ID/time, authorized operator and matching target. | Cannot restore/target ambiguous: STOP before migration. |
| 2.2 Run `npm run db:generate`, then `npm run db:deploy` in the dedicated operator process. | LOCAL generation; **WRITE SQL schema** | All seven known migration IDs apply successfully, command exit 0. No customers/tier/price/order fixtures appear. | Any error: stop; inspect `_prisma_migrations` and partial DDL. Do not run migrate dev/reset/seed or blindly resolve history. Recovery C below. |
| 2.3 Run `npx --no-install prisma migrate status`; inspect schema constraints/indexes and migration rows in a read-only console. | READ SQL | All seven finished, no unresolved failures. Check 12 app tables, six enums, indexes, constraints, two enabled triggers and absence of sequences against readiness section 8. Verify all four Excel tables are empty before initial bootstrap. | Pending/failed/missing/custom-check drift: investigate; status alone does not prove no drift. |
| 2.4 Execute only the signed create-only tier/initial-ADMIN procedure described below, once. | **WRITE SQL** | Exactly the approved tiers and one authorized ADMIN with secure hash; zero Customer rows from bootstrap; zero AccountTokens/mail. | Conflicts/nonempty unexpected state/unknown admin: no overwrite, stop. Transaction rollback or investigate committed result before retry. |
| 2.5 Independently review bootstrap result; securely transfer administrator credential to its owner. | READ / secure credential handoff | Active ADMIN, no Customer relation, correct normalized email, sessionVersion 0, password hash present; Tier 1 rank 1 / Tier 2 rank 2 (if approved unchanged). | Never output hash/password. Correct wrong bootstrap through reviewed procedure/recovery, not public reset or seed. |
| 2.6 DBA applies the reviewed [grant script](runtime-grants.sql) to the approved fresh login after migration, with separate authorization. Verify [R1](PRODUCTION-CONFIGURATION.md#database-roles) including PUBLIC, membership, ownership and default ACLs. | **WRITE grants** + READ verification | Exact effective permissions, runtime TLS and identity verified. Disable temporary operator access under the ownership policy. | Stop on missing or excess rights, operator membership, DDL or migration-history access. Use catalog inspection in production. Run denial probes only on the disposable cluster. |

For R1, compare the effective rights in the [schema test](../tests/runtime-permissions/schema.test.ts)
with the production catalog under the verified runtime identity. Use only its
read-only catalog queries, substituting the approved identities and checking
privilege names against the installed PostgreSQL version. Verify no additional
column grants, grant options, schema ownership or inherited operator privileges.
Record the comparison privately before enabling the application.

Migration commands, **future authorized Production operations only**:

```text
npm run db:generate
npm run db:deploy
npx --no-install prisma migrate status
```

Read-only verification SQL (execute in the verified Production console; outputs
keep account and role evidence in the private ledger):

```sql
SELECT migration_name, finished_at IS NOT NULL AS finished,
       rolled_back_at IS NOT NULL AS rolled_back, applied_steps_count
FROM "_prisma_migrations" ORDER BY migration_name;

SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' ORDER BY table_name;

SELECT tablename, indexname FROM pg_indexes
WHERE schemaname = 'public' ORDER BY tablename, indexname;

SELECT conrelid::regclass AS table_name, conname, pg_get_constraintdef(oid)
FROM pg_constraint WHERE connamespace = 'public'::regnamespace
ORDER BY conrelid::regclass::text, conname;

SELECT t.typname, array_agg(e.enumlabel ORDER BY e.enumsortorder) AS labels
FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid
WHERE t.typnamespace = 'public'::regnamespace GROUP BY t.typname ORDER BY t.typname;

SELECT relname FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind = 'S';

SELECT tgrelid::regclass AS table_name, tgname, tgenabled, pg_get_triggerdef(oid)
FROM pg_trigger WHERE NOT tgisinternal AND tgrelid IN (
  SELECT oid FROM pg_class WHERE relnamespace = 'public'::regnamespace
) ORDER BY tgname;

SELECT (SELECT count(*) FROM "OrderSheetVersion") AS versions,
       (SELECT count(*) FROM "OrderSheetActive") AS pointers,
       (SELECT count(*) FROM "OrderSheetDraft") AS drafts,
       (SELECT count(*) FROM "OrderExport") AS exports;

SELECT "rank", "name" FROM "PricingTier" ORDER BY "rank";
SELECT "role", "active", COUNT(*) FROM "User" GROUP BY "role", "active";
SELECT COUNT(*) AS customer_count FROM "Customer";
SELECT COUNT(*) AS account_token_count FROM "AccountToken";
SELECT COUNT(*) AS price_count FROM "ProductPrice";
SELECT COUNT(*) AS order_count FROM "Order";
SELECT COUNT(*) AS order_item_count FROM "OrderItem";
SELECT COUNT(*) AS limiter_count FROM "LoginRateLimit";
SELECT u.email, u.role, u.active, u."sessionVersion",
       u."passwordHash" IS NOT NULL AS password_present,
       NOT EXISTS (SELECT 1 FROM "Customer" c WHERE c."userId" = u.id) AS no_customer
FROM "User" u;
```

### Guarded first-ADMIN/tier bootstrap — Milestone 7C

`npm run db:bootstrap` runs `scripts/production/bootstrap.ts` under Node 24 with
the server-only condition. It is separate from the unchanged development seed and
is never run by install, build, migrations or deployment. It does not migrate,
modify grants, call Sanity, issue tokens or send email. Production execution has
**not occurred** and requires its own authorization after phases 0–2 prerequisites.

Use a clean operator process and the reviewed checkout. Securely inject only the
intended operator `DATABASE_URL`; the tool does **not load `.env*` files**. No
AUTH_SECRET, AUTH_URL, Resend key, sender, seed variable or password env variable
is needed. Do not use a shell transcript/debugger that records secret keystrokes,
dump environment variables, or put secrets in command arguments/history. Obtain the
real ADMIN email from the owner; there is no default or fixture fallback.

The URL must explicitly name PostgreSQL host, port (default 5432), database, user
and password. The database is a single unescaped 1–63-character identifier using
letters/digits/underscore/dot/hyphen; schema is strictly `public`. The only supported
query parameter is a single `sslmode`. Remote hosts require `require` or `verify-full`;
both use certificate/hostname verification (`rejectUnauthorized: true`). Loopback
may omit TLS or use `disable` solely for disposable local rehearsals. Use a
provider-approved direct operator connection; unsupported options, encoded database
paths, socket/multi-host targets, query overrides and ambiguous parsing refuse.
Do not bypass provider security requirements by blindly stripping options, and do
not disguise a production connection as loopback through a tunnel. Parsed identity
cannot prove business intent; independently verify provider branch/database before
any command. CLI `--expected-host` uses the displayed lowercase hostname.

The local URI inspected in 7D has a pooled endpoint and `channel_binding=require`;
it is not an approved operator target and the bootstrap parser rejects that shape.
Follow the [7C connection compatibility procedure](PRODUCTION-CONFIGURATION.md#7c-connection-compatibility)
to obtain a provider-issued direct target and review certificate-verified TLS
requirements. Mandatory channel binding/custom certificate options remain a STOP
until supported by separately reviewed work. Never test connectivity with bootstrap
inspection during an identity-only infrastructure audit.

Use the [exact database role requirements](PRODUCTION-CONFIGURATION.md#database-roles):
bootstrap applies SHARE ROW EXCLUSIVE locks to all nine inspected tables, including
`_prisma_migrations`. SELECT plus INSERT alone is insufficient; the operator needs
the version-appropriate lock privilege/ownership on each table. Runtime must not
inherit this operator capability or object ownership.

Both inspection and apply require all target acknowledgements. The tool prints
only host/port/database/schema/TLS and the exact confirmation string before checking
the supplied acknowledgements. The examples are placeholders, **not executable
production authorization**. `ADMIN_EMAIL` must be replaced with the approved identity.

Read-only plan (no password prompt/hash, zero writes):

```text
npm run db:bootstrap -- --expected-host HOST --expected-port PORT --expected-database DB --admin-email ADMIN_EMAIL --allow-production --confirm HOST:PORT/DB
```

Inspect the displayed target, normalized email, counts and creation plan. A ready
plan proposes only `Tier 1` / rank 1, `Tier 2` / rank 2 and one active ADMIN with
sessionVersion 0 and no Customer relation. Each per-product price is still supplied
independently later. Save/review the plan hash in the restricted release ledger.

After separate approval of that exact plan, apply:

```text
npm run db:bootstrap -- --expected-host HOST --expected-port PORT --expected-database DB --admin-email ADMIN_EMAIL --allow-production --confirm HOST:PORT/DB --apply REVIEWED_SHA256
```

Apply first repeats inspection and checks the hash, then requires an interactive
TTY and two matching hidden password entries (15–128 characters). Native Node raw
input disables echo; no visible readline fallback, CLI password option, password
artifact or environment password is provided. Backspace works; Ctrl+C/control
input, EOF, mismatched entries, timeout or unavailable raw mode refuse and restore
terminal mode. No DB transaction is held while awaiting input. Hashing uses only
the central `lib/auth/password.ts` Argon2id helper before the write transaction.
See [Node 24 TTY behavior](https://nodejs.org/docs/latest-v24.x/api/tty.html).

Inspection runs in a read-only repeatable-read transaction. The eight tables
listed in the lock set below and migration history must be accessible. All seven
checked-in migrations must be finished, without
failed/rolled-back/extra records, with matching SQL checksums (LF/CRLF equivalents
accepted). A missing schema/history, unexpected data or drift refuses. This checks
migration identity and required table/field access, not every possible privileged
schema change; retain phase 2.3's independent schema/constraint review.

The SHA-256 plan binds `big-wicks/initial-bootstrap/v1`, host/port/database/public
schema/TLS, normalized email, intended tier names/ranks and ADMIN role/active/version,
observed state fingerprint and migration identities/checksums. It contains no
password, password hash, URI or credentials and is an exact-review check, not an
authentication token. Apply re-reads it under locks; changed/unexpected state refuses.

The write uses one READ COMMITTED transaction with SHARE ROW EXCLUSIVE locks on
`_prisma_migrations`, User, Customer, PricingTier, ProductPrice, AccountToken, Order,
OrderItem and LoginRateLimit, in that order. These self-conflicting locks serialize
bootstrap callers and block competing writes while allowing normal reads. Fresh
reads after lock acquisition avoid using a snapshot taken before another caller
committed. Lock wait is limited to five seconds, transaction to 15 seconds; failures
are not automatically retried. After two tier inserts and one ADMIN insert, full
postconditions are checked before commit and read back independently afterward.
See [PostgreSQL locking semantics](https://www.postgresql.org/docs/18/sql-lock.html).

Use migration/operator credentials for migrations and separately approved
bootstrap/operator credentials for bootstrap. Inspection requires SELECT on all
listed tables; apply also needs INSERT on User/PricingTier and sufficient privilege
for the table lock mode on every listed table (ownership or, on supported PostgreSQL,
MAINTAIN/UPDATE/DELETE/TRUNCATE privilege). A role with only SELECT/INSERT cannot
take these locks. The tool does not grant privileges; a DBA must approve and verify
them. Keep normal runtime credentials least-privileged and remove operator access
from the application environment after the operation.

Expected readback: exactly the two tiers and one supplied active ADMIN, version 0,
Argon2id password present (never printed), no Customer relation. Customer users,
Customer, ProductPrice, AccountToken, Order, OrderItem and LoginRateLimit counts must
all be zero. The CLI prints safe counts/status and emailsSent 0 after creation.
Run the read-only command again and independently check the SQL counts above before opening
the app. Real Production login smoke remains phase 8, separately authorized.

Recovery is deliberately narrow:

- Unexpected or partial state: STOP and investigate; no repair, upsert, deletion,
  tier rename/rank change, activation or CUSTOMER-to-ADMIN conversion.
- SQL failure before commit: transaction rolls back; dry-run and verify state first.
- Lost connection/result around commit: outcome is uncertain; dry-run first, never
  blindly reapply. A post-commit readback failure does not prove rollback.
- Exact completed state: `already-complete`, exit 0, no writes or password prompt.
  Requires only the two exact tiers, exactly the supplied active ADMIN with version
  0/Argon2id hash/no Customer, and all other listed counts zero. A concurrent loser
  may report this or safely refuse changed/locked state; it never overwrites.
- Subsequent activity, changed ADMIN state, extra tiers/users or partial completion:
  refuse. This tool is only for initial bootstrap, not ongoing account maintenance.
- Lost ADMIN password later: separate owner-verified recovery with backup, a reviewed
  password-hash update and sessionVersion increment/token invalidation. Public ADMIN
  reset remains unsupported; bootstrap cannot reset a password.

OPS-01 **tooling/rehearsal is complete**. Actual production target/ADMIN confirmation,
backups, permissions, dry-run review and execution authorization remain live gates.

### Additional ADMIN creation — Milestone 7E

After initial bootstrap, use the separate `db:add-admin` operator command for an
additional authorized staff identity. Obtain approval for the exact target/email
and take the required backup first. This example is a placeholder, not live
execution authorization:

```text
npm run db:add-admin -- --expected-host HOST --expected-port PORT --expected-database DB --admin-email ADMIN_EMAIL --allow-production --confirm HOST:PORT/DB
```

Use a clean operator process with the intended `DATABASE_URL` securely injected;
no `.env*` files are loaded. The same target parser, explicit driver fields,
public-schema restriction and certificate-verified TLS/connection compatibility
rules described above apply. All target acknowledgements are mandatory. This
command has no dry-run/`--apply` mode: after validating flags, displaying the safe
target and normalized email, and checking that the email is absent, it prompts
twice for a hidden password. Review the displayed identity before entering it;
Ctrl+C cancels. A noninteractive or redirected terminal refuses. Never put the
ADMIN password in arguments, environment variables, files, transcripts or logs.

The existing hidden-input helper requires matching 15–128-character entries;
the shared Argon2id helper hashes before opening the final transaction. Within
one READ COMMITTED transaction the tool verifies the connected database name,
checks email absence again and creates exactly one User: `role=ADMIN`,
`active=true`, `sessionVersion=0`, generated password hash, no Customer relation.
Existing users always refuse, including disabled users and CUSTOMER accounts.
The unique email constraint arbitrates simultaneous attempts: at most one succeeds,
and the other receives a safe duplicate refusal. There is no upsert, role change,
reactivation, password reset or deletion. This tool requires neither empty tables
nor a particular pricing-tier state; it never reads or changes tiers and creates
no Customer, AccountToken or email.

Unlike initial bootstrap, additional creation needs SELECT/INSERT on User and
normal schema/connection access; it does not take bootstrap's broad table locks
or require tier-write privileges. Have the DBA verify the temporary operator role
and existing schema/unique constraint. No migration or grant runs automatically.
The command is never invoked by installation, build, deploy or migrations.

Success prints `Additional ADMIN created`, normalized email, ADMIN role, active
true, customer created 0 and email sent 0. It never prints passwords, hashes or the
connection URI. Independently verify the authorized identity and securely hand
off its credential; any live login smoke requires its own authorization. On a
duplicate, inspect the existing identity without trying to repair it with this
tool. On any database/connection failure, stop and independently check whether the
insert committed before retrying; an uncertain result does not prove rollback.
There is no automatic retry or password recovery through this command.

Rehearse with `node tests/bootstrap/run.mjs`: a fresh disposable loopback cluster,
isolated source without `.env*`, no inherited application credentials, and blocked
remote application access. It includes additional-admin tests plus bootstrap and
hidden-input regression tests, lint and typecheck. No Preview/Production execution
or real ADMIN creation is part of Milestone 7E.

## Phase 3 — Production Sanity catalog import, all unavailable

Prerequisite: phases 1–2 complete; separately authorized Sanity write, protected
artifact supplied and backed up; one import operator, other catalog edits paused.

| Step / action | Mutation | Expected result and verification | STOP / recovery |
| --- | --- | --- | --- |
| 3.1 Confirm resolved artifact and key mapping. If only prices/content need approved edits, preserve all supplied keys; use a new file and retain original. | LOCAL private files | 302 intended rows/17 categories; exclusions and W515B/W515BC decision match preserved review; all false; Unit Cost absent. | Any blank/new/changed key or changed resolution: stop and recover original mapping. |
| 3.2 Obtain full dataset backup/export before import. Inspect full content for private fields, drafts/releases or unrelated data. | READ remote + LOCAL backup | Empty or exactly reconciled target; restore path verified. | Unexpected content: stop. Importer preserves unrelated fields and is not a sanitizing export tool. |
| 3.3 Inject full-read scoped operator token into SANITY_API_WRITE_TOKEN. Clear nonproduction designation for this process; keep ALLOW_PRODUCTION_CATALOG_IMPORT false. Run dry-run below. | READ only | Correct PROJECT/DATASET, `productionGuarded: true`, productsInFile 302, errors 0; empty target: newProducts 302, newCategories 17. Record hash, counts and file checksum. | Wrong target/guard/count, errors or draft/revision conflict: no apply. Correct/review and dry-run again. |
| 3.4 After separate final plan approval, use scoped write token and set operator-only ALLOW_PRODUCTION_CATALOG_IMPORT exactly true; run exact hash/confirm/flag apply below. | **WRITE Sanity** | `applied: true`; product transaction sent for new import. Categories commit first then products. | Any uncertain outcome: do not blindly retry; inspect target and produce new dry-run. Recovery D. |
| 3.5 Immediately disarm production apply env and remove write capability; rerun same-file dry-run with full-read credential. | READ verification; credential cleanup | 302 unchanged / 0 new / 0 updates / 0 errors; correct target. Independently verify 302 products/17 categories and zero available. Verify each newly imported product has `publiclyVisible=false`. | Mismatch: hold public exposure and investigate before prices/customer access. |

Reconcile the approved public listing and slug set separately from wholesale
availability. New imports start with `publiclyVisible=false`. Existing flags
are preserved. Missing/null legacy flags default to visible even when
`available=false`. Review explicit public exclusions and exposed fields including
packing before publication. See [public catalog](PUBLIC-CATALOG.md).

Use an existing preserved resolved file at the reviewed path; these example names
must be replaced with its approved filenames. Do not run prepare on a blank-key source.
If an approved revised pricing artifact is needed, `catalog:prepare` on an
**already keyed** file preserves its keys and creates a new `.pricing.csv`; it
writes locally only and refuses overwrites. Inspect every key before accepting it.

```text
npm run catalog:import -- data/onboarding/production-reviewed-resolved.csv --project PROJECT --dataset DATASET
```

Apply only after the above gates, with production env acknowledgement injected:

```text
npm run catalog:import -- data/onboarding/production-reviewed-resolved.csv --project PROJECT --dataset DATASET --apply REVIEWED_PLAN_HASH --confirm PROJECT/DATASET --allow-production
```

Sanity post-import checks in the authorized read-only content query tool (raw
perspective; no write) can include:

```groq
{
  "products": count(*[_type == "product"]),
  "categories": count(*[_type == "category"]),
  "enabled": count(*[_type == "product" && available == true]),
  "draftOrRelease": count(*[_type in ["product", "category"] &&
    (_id in path("drafts.**") || _id in path("versions.**"))]),
  "missingCategory": count(*[_type == "product" && !defined(category->name)])
}
```

Expected fresh production result: 302 / 17 / 0 / 0 / 0. Compare the **set of
catalogKeys**, SKUs, names, categories, brand/packing and exclusions to approved
source, not just counts; spot-check both W515B/W515BC against original recorded
decision. Full private-field inspection is additional to this narrow query.
Do not put output containing accidental private data into public evidence.

## Phase 4 — Domain attachment and DNS cutover under protection

Prerequisite: phases 1-3 targets/schema/catalog verified, confirmed domain ownership
and apex/www policy, separately authorized candidate deployment and DNS change,
current DNS/config snapshots. Prices/customer accounts need not yet be imported. Preserve
the existing public site until these gates can be satisfied.

| Step / action | Mutation | Expected result and verification | STOP / recovery |
| --- | --- | --- | --- |
| 4.1 Build/deploy the approved Production-scoped candidate behind verified access protection, for authorized operator use. Keep AUTH_URL/site origin set to the approved final origin. | **WRITE deployment**, separately authorized | Correct release commit, platform native packages and Node 24.x confirmed; no migration/seed in build. Do not attempt browser-based imports until domain/HTTPS steps below pass. | Wrong environment, failed build or inability to protect candidate: stop/revert candidate or config (A/B). Never promote a Preview-configured artifact. |
| 4.2 Verify registrar/DNS authority and record current records/TTLs. Attach confirmed domain to intended Vercel Production project. | READ then **WRITE config** | Correct project, primary domain and optional alias/redirect policy. | Ownership/project conflict: stop, do not guess domain or transfer ownership. |
| 4.3 Enter exactly the DNS records shown by the current Vercel domain workflow. Preserve existing mail/TXT records. | **WRITE DNS** | Vercel verification and DNS resolution converge; ledger records old/new records and time. | Unexpected service/email impact: recovery H, stop further changes. Never paste guessed IP/CNAME values from this document. |
| 4.4 Wait for verification and valid HTTPS certificate on canonical and redirect origins. Check protection still limits unfinished candidate. | READ | Trusted certificate, no browser error/redirect loop; HTTP redirects to HTTPS. | TLS/propagation/protection failure: do not invite or expose unfinished production. |
| 4.5 Verify/update Production AUTH_URL and NEXT_PUBLIC_SITE_URL to exact final HTTPS origin; rebuild/redeploy Production candidate if anything changed. Recheck Sanity credentialed CORS for exact editor origin. | **WRITE config/build** if needed | Both values match approved canonical origin; regenerated metadata and setup/reset links will use final origin. | Preview/localhost/alias mismatch, wrong baked dataset: stop and correct/rebuild (B). |
| 4.6 Check public canonical/OG, sitemap/robots; inspect www/apex redirects. | READ | Verify canonical HTTPS URLs for `/`, `/contact`, `/fireworks-near-new-buffalo-mi`, `/wholesale`, `/products` and exactly the eligible public product details. Compare the URL set with the approved published catalog using the [SEO checklist](SEO.md#client-facts-and-manual-post-deploy-checklist). Protection may be active, but app's production indexing must be correct for release. | Unexpected, missing or duplicate sitemap URL, catalog outage, wrong host or all-site noindex after protection removal: stop public release. |

The final domain must work before phase 5 ADMIN login: Auth.js redirects to
AUTH_URL, so a temporary deployment hostname is not a reliable substitute.
DNS attachment is not the invitation/public-release decision. If protection cannot
remain in place during cutover, keep the known-good public deployment active until
an equivalent controlled test/cutover plan is approved. Do not rely on robots or
hidden products to prevent public access to an unfinished retail site.

## Phase 5 — Private production pricing import

Prerequisite: verified production catalog + SQL tiers/ADMIN; phase 4 protected final-domain candidate; backed-up database and
approved independently supplied pricing file; no customer release yet.

| Step / action | Mutation | Expected result and verification | STOP / recovery |
| --- | --- | --- | --- |
| 5.1 Sign in as real ADMIN. Open `/admin/pricing`, download current export; compare current rank/name headers and keys to approved pricing artifact. Capture pre-import DB backup. | READ + private LOCAL export | Header `catalogKey,sku,productName,category,available` + all current tier columns. Empty baseline prices for first import. | Wrong tier/keys, conflicting values, unexplained fixtures: stop. |
| 5.2 Upload reviewed CSV, review exact values and per-tier create/update/remove/unchanged counts; confirm only after review. | Preview READ; **WRITE SQL on confirm** | First full two-tier 302-product import would create 302 rows per tier; **not current known data**. Partial staging uses only signed expected counts (known source currently 280 Tier 2 / 0 Tier 1) and does not approve launch. | Unknown SKU/name warning, wrong prices, accidental blanks/removals, stale preview: stop, correct source/export and preview again. No percentage derivation. |
| 5.3 Export after import and compare every key/tier/decimal to approved artifact; privately archive before/after. | READ | Exact values/counts, no Unit Cost; omitted products unchanged, approved blanks absent as rows. | Mismatch: keep products false, hold customers; restore through reviewed corrective CSV or DB recovery E. |

No SQL price importer exists in catalog tooling. Use `/admin/pricing`; max 256 KiB,
500 product rows, 4,096 chars/record. Upload only current headers, exact decimals,
no symbols/exponents/excess scale. Blank removal requires separate acknowledgment.
Preview expires after ten minutes; changes to catalog/tier/prices/admin invalidate it.

Read-only per-tier count check:

```sql
SELECT t."rank", t."name", COUNT(p."catalogKey") AS price_rows
FROM "PricingTier" t LEFT JOIN "ProductPrice" p ON p."pricingTierId" = t."id"
GROUP BY t."id", t."rank", t."name" ORDER BY t."rank";
```

Do not pass a price gate using counts alone: compare product identity and exact
case prices. Tier 1 source and 22 unresolved Tier 2 prices still need client action
unless an explicitly narrower approved launch is recorded.

## Phase 6 — Verify full catalog and launch assortment

Prerequisite: aligned production Sanity and SQL, imported approved pricing, products
still false, data owners available. These are remote reads, not publication.

| Step / action | Mutation | Expected result and verification | STOP / recovery |
| --- | --- | --- | --- |
| 6.1 Inject aligned production DATABASE_URL and public Sanity pair into read-only operator process; run `npm run catalog:audit`. | READ remote | documentCount 302, expected priceCount; classify every issue. Exit 0 = no issues, 1 = issues, 2 = audit could not complete. | Exit 2 is not an empty catalog. Key duplicates/orphans/invalid prices/tiers are hard stops; repair against backups/source. |
| 6.2 Inspect all 302 products against launch-readiness matrix, including every intended tier price while hidden. | READ | Valid keys/SKUs/name/categories, brand/packing, approved price coverage and manual content/availability decision. | All-false catalog suppresses available-price checks. Do not treat zero pricing findings as completeness. |
| 6.3 Classify missing images/descriptions and approved exceptions separately from integrity errors. Sign off exact launch subset and tiers. | None | Explicit optional-content acceptance or completed content. Missing-image placeholder and absent description are understood by staff/client. | Do not enable arbitrary products to make an empty catalog look complete. Hold affected assortment until approved. |

No product is enabled here. Audit can return exit 1 for expected missing optional
content; record those exact codes and client-approved omissions. Never waive key,
price, category-mapping or unexpected-availability issues under a generic warning waiver.

The audit checks **all configured tiers**, not just the approved launch cohort.
If the client explicitly chooses a Tier 2-only release, document any Tier 1
`available_product_missing_valid_price` findings as deferred-tier findings with
proof that Tier 1 customer access is held back. Review/disable non-launched accounts
under the approved active-flag plan; merely omitting invitations does not revoke
an already-configured account. A missing price in a tier actually receiving access
remains a STOP. Do not claim a clean audit when accepting this narrow exception.

## Phase 7 — Import customers, send nothing

Prerequisite: approved real source and tier assignment, exact environment verified,
backup captured, ADMIN access working. Any internal smoke CUSTOMER must be a
specifically approved real staff-owned account with accurate supplied fields.

| Step / action | Mutation | Expected result and verification | STOP / recovery |
| --- | --- | --- | --- |
| 7.1 Download template from `/admin/customers/import`; validate source privately. | READ / LOCAL | Exactly `companyName,customerNumber,email,pricingTier,active`; real approved identities, no test fixtures/default passwords. | Missing customer numbers/tiers or inferred data: return to client. |
| 7.2 Upload and inspect preview, every identity/tier/active flag and total. | READ | Max 128 KiB/250 rows/2,048 chars per record; no duplicates/collisions/errors. | Any collision rejects whole create-only batch. Never alter existing accounts through CSV or change email just to evade collision. |
| 7.3 Explicitly confirm creation. | **WRITE SQL** | Approved N User/Customer pairs, null passwords, correct CUSTOMER role and active flags; result states **no invitations sent**. | Error/lost response: check actual list/counts before retry. No blind replay; recovery F. |
| 7.4 Compare created list to source and private ledger. Check zero unexpected AccountTokens and provider send events for import window. | READ | Exact identities/tiers/counts; no email side effects and no fixture accounts. | Any unexpected mail/token or wrong tier/active flag: stop campaign; investigate before any invitation. |

Imports do not require Resend sending. Leave all recipients uninvited until phase
8 internal test and phase 10 explicitly approved campaigns. Merely importing an
active passwordless customer does not permit login. Review customer import source,
IDs, active flags and planned cohort again immediately before sending.

## Phase 8 — Real-domain internal smoke, before customer campaign

Prerequisite: actual HTTPS domain, proper environment, confirmed mail senders and
recipients, explicit authorization for internal email and account actions. Only
approved staff identities/mailboxes. Products still false initially.

| Step / action | Mutation | Expected result and verification | STOP / recovery |
| --- | --- | --- | --- |
| 8.1 Anonymous public browse and protected-route checks. Test ADMIN login/dispatcher/logout on real domain. | READ; auth/limiter/cookie writes | Public pages render; anonymous protected reads denied without private data; ADMIN reaches `/admin`, cannot order as CUSTOMER; logout returns login. Browser callback URL cannot redirect externally. | Wrong routing/access/cache or login failure: stop, investigate config/code; no campaign. |
| 8.2 Browser DevTools cookie review (do not copy values). | READ | HTTPS session cookie Secure + HttpOnly + SameSite=Lax + Path=/, host-only (no Domain); expected `__Secure-` prefix; no session on unrelated alias. Confirm expected expiry/refresh behavior. | Missing flags or insecure effective origin: stop; fix ingress/AUTH_URL, fresh login. |
| 8.3 Inspect ingress behavior and sensitive response caching using approved benign checks; verify relevant Origin rejection using existing test procedure in controlled environment. | READ / bounded request checks | Trusted Host/forwarded proto; no permissive allowedOrigins; protected HTML/RSC/session/export not shared-cached; token pages no-referrer/private-no-store/noindex. | Cross-host/cached private output: stop immediately; restrict access and investigate. Do not run load or hostile payload tests on production. |
| 8.4 Send a separately approved individual setup invite to approved staff-owned CUSTOMER account; check Resend event and actual inbox/Spam, authenticate email results, inspect link locally. Complete setup once. | **MAIL + WRITE SQL** | Link is final HTTPS origin; accepted marker, inbox delivery observed, chosen password login works, same link unusable after use; account remains in approved active state. | Wrong recipient/origin, no delivery/Spam problem, unusable accepted link: stop before customer cohort; recovery G and email investigation. Gmail Spam was observed previously. |
| 8.5 Request reset for that staff-owned configured CUSTOMER; complete once; verify prior session denied and account flags unchanged. Test logout/back/forward then fresh protected request. | **MAIL + WRITE SQL** | Generic request response, final-domain link, single-use reset, renewed password works; old session no longer authorizes. Previous browser content may remain until fresh request. | Any failure: hold campaign, resolve before re-testing. Do not use ADMIN public reset or send to real customer as a test. |
| 8.6 Submit one approved internal contact message with real staff Reply-To to confirmed contact inbox; verify received content/routing and inbox/Spam. | **MAIL + limiter WRITE** | Success/acceptance plus actual inbox evidence; no customer data in logs. | Failed/uncertain send: inspect provider/inbox, avoid blind retries; verify DB/AUTH_SECRET as well as email settings. |
| 8.7 Inspect public, login, admin, Studio and customer empty-state at representative phone/tablet/desktop (390/768/1440 px). Mount configured Studio with authorized editor. | READ, editor sign-in only | No overflow/broken assets, readable controls, real fonts/images, correct dataset and permissions. | Broken critical flow/Studio or asset: fix before publication; avoid test edits to real products. |

Record token expiry policy using existing isolated tests (setup 24h/reset 1h) and
actual issued timestamp/expiry metadata without raw token. A wall-clock production
expiry test requires scheduling an approved internal follow-up; do not change clocks
or real customer tokens. Test invalid/reused links immediately; verify expiration
later if that is part of the owner-approved smoke criteria.

No deliberate production email outage is required: saved-order failure guarantees
come from isolated tests. Inspect real status and staff recovery capability next.

## Phase 9 — Approved pilot availability, order smoke, then full approved subset

Prerequisite: internal domain/auth/contact smoke passed; approved readiness matrix
and exact pilot real product(s); staff-owned CUSTOMER and approved order-test
handling; no external campaign yet. Take a new Sanity backup.

| Step / action | Mutation | Expected result and verification | STOP / recovery |
| --- | --- | --- | --- |
| 9.0 Confirm approved template policy per tier. If applicable, use `/admin/order-sheets` to upload, review and activate the approved version. | READ or separately approved **WRITE SQL** | Tier, price column and mapping reviewed. Record active version or approved snapshot fallback. | Hold on invalid workbook, stale preview or wrong tier. Follow [order sheets](ORDER-SHEETS.md). |
| 9.1 In Studio publish available=true only for the explicitly approved pilot products after verifying prices for each intended tier. | **WRITE Sanity** | Refreshed customer portal shows exactly eligible pilot products and their current tier prices; false/unpriced products absent. | Unexpected key/price/product: set affected availability false in a reviewed change, audit and hold (D/E). |
| 9.2 Authorized internal CUSTOMER enters case counts, reviews server values, submits one clearly coordinated staff test request. | **WRITE Order + MAIL** | One BW reference, exact cases/prices/totals and immutable product/business snapshots; confirmation renders. Staff knows not to fulfill smoke request. | Unknown outcome: retry **same review**, never create a replacement review. Reconcile by reference/time/company before proceeding. |
| 9.3 Staff opens `/admin/orders` and reference detail, checks accepted/delivery vs persistence and records offline handling of smoke request. | READ / external staff ledger | One saved order, correct staff recipient and actual notification status. Compare pinned version or fallback, download and attachment bytes. Staff can use Generate/retry Excel without another email. If FAILED/PENDING, saved request can be handed off manually. | Missing order, duplicate unexpected order, wrong recipient/snapshot or inability to reconcile: STOP release. No in-app delete/status-edit exists; retain and annotate smoke reference in staff ledger. |
| 9.4 Verify each intended tier with a separately approved real staff-owned customer context or controlled approved tier change; reset context afterward. Check customer isolation and quantities/review on 390/768/1440 px. | READ / approved tier WRITE only if needed | Correct tier-only prices, no cross-customer confirmation access; no other-tier price payload. Cases and finalization language understood. | Tier/context ambiguity or unavailable pricing: hold affected cohort. Do not fabricate a customer just for testing. |
| 9.5 Publish remaining approved availability subset, one owner/change window; refresh/audit after publication, archive updated content baseline. | **WRITE Sanity**, READ verification | Enabled set equals signed matrix; valid price for every intended launched tier; optional content omissions documented. | Any unexplained true product/missing price/key mismatch: stop and re-hide affected set, investigate. Never infer from BoxHero stock. |

Enabling a product requires a business decision already made, not an automated
inventory inference. Never reapply the original all-false import file after this
phase without reviewing every difference; it can overwrite later content/visibility.

## Phase 10 — Final go/no-go, public opening and separate invitation cohorts

Prerequisite: phases 0–9 passed, all hard stops resolved, named monitoring staff
present and separately authorized public release/invitation timing/cohort.

| Step / action | Mutation | Expected result and verification | STOP / recovery |
| --- | --- | --- | --- |
| 10.1 Complete final checklist below; release owner/data approver sign ledger. | None | Every mandatory box has evidence, not an assumption. | Any unchecked integrity/config/data/operations gate: NO-GO. |
| 10.2 Release approved Production deployment from temporary protection / switch approved production alias as applicable. | **WRITE hosting** | All five fixed routes and eligible product pages usable/indexable over HTTPS. Repeat 4.6 against the final catalog; protected surfaces remain authenticated/noindex. | Wrong public response, noindex or access exposure: rollback A/B/H as applicable; hold invites. |
| 10.3 In `/admin/customers/invitations`, select only small approved first customer cohort (suggest 3–5), preview every recipient, then confirm. | Preview READ; **MAIL + SQL** | Selected active/passwordless customers only; truthful accepted/stale/not-attempted/unconfirmed rows. Owner confirms actual receipt/setup experience before next cohort. | Any routing/tier/origin/delivery issue: stop additional batches; recovery G. Accepted does not prove delivery. |
| 10.4 Review outcomes/current candidate list; proceed to remaining approved cohorts, max 25 per batch. | **MAIL + SQL** | Per-batch ledger reconciled, quota/headroom maintained, no automatic full-list send. | Interruption/quota/stale actor/recipient: refresh and review. Never replay spent preview or blindly resend earlier accepted rows. |

Bulk is sequential with 600ms pacing and a 300-second requested duration; provider
call delays plus DB work can still exhaust limits. Prefer smaller batches if
duration evidence is insufficient. Quotas: 100 bulk/hour globally, 3/recipient/15min
shared with individual, individual 30/hour globally. Reset/contact/order traffic
uses the same provider credential and adds load. Do not promise all recipients
can be invited at once based only on app quota. No background retry campaign exists.

## Phase 11 — First hour, first day and handoff

Prerequisite: public opening/cohort outcomes recorded; staff coverage active.

| Step / action | Mutation | Expected result and verification | STOP / recovery |
| --- | --- | --- | --- |
| 11.1 First hour: inspect deployment errors/latency, DB connectivity, Sanity/catalog reads, mail events/quota and refreshed admin orders every 10–15 minutes and after each cohort. | READ | No unexplained routing/identity error; every saved reference assigned to staff, PENDING/FAILED handled manually. | Pause campaigns on anomaly; restrict customer access if integrity is uncertain. Use appropriate rollback branch below. |
| 11.2 First day: opening/midday/closing order and mail reconciliation; review support/Spam/bounces and limiter failures. | READ / approved offline handoff | Compare saved SQL references to staff order ledger, never inbox alone; record delivery issues, attempted resends and unresolved cases. | No responsible order owner or unhandled requests: stop new cohorts, escalate immediately. |
| 11.3 Capture post-launch backup/config/content/artifact baseline; confirm continuing coverage/restore access and remove temporary operator write credentials. | Backup/config operations | Restorable baseline, approved production availability retained, no lingering production import opt-in/seed/test preloads. | Backup failure or lost custody: repair before routine changes, preserve existing evidence. |

Proposed check cadence is internal and requires owner agreement. Do not advertise
it as a customer response-time guarantee. Monitor without passwords/tokens/URLs,
private CSV contents, message bodies or unnecessary prices in logs.

## Hard STOP conditions

- Production app or operator points at Preview SQL, wrong DB branch/role or wrong
  Sanity dataset; Preview can access production SQL/write credentials or real customers.
- Missing/weak AUTH_SECRET, inconsistent secret across production instances, insecure
  effective origin/cookies, wrong setup/reset host or Preview URL in email.
- Seven migrations not applied/verified, missing effective privileges or elevated
  runtime access, unresolved migration failure or schema drift;
  no usable pre-mutation backup/restore process; missing reviewed bootstrap procedure.
- Missing/changed/regenerated catalogKeys, wrong W515B/W515BC decision, unapproved
  exclusions, unexpected true availability, private prices/Unit Cost in public Sanity.
- Unresolved price for an enabled product/tier being launched without explicitly
  approved narrower assortment; unknown customer tier/active flag or fixture customer.
- Sender domain unverified, order/contact recipient unconfirmed/wrong, unexplained
  email to real customer before campaign approval, failed delivery smoke.
- Public site mistakenly noindex, incorrect canonical host or sitemap, private
  routes/indexing/cache/access incorrect, unresolved public business facts/claims.
- Missing staff order coverage, unusable Excel export/recovery, inability to find saved references, unhandled
  PENDING/FAILED, wrong/duplicate order snapshot, unknown acceptance after failure.
- Credible reachable critical/high runtime advisory or a regression in auth,
  revocation, invitation concurrency, order integrity or private-data isolation.

For each stop: stop dependent mutations, preserve current evidence/backups,
identify owner and containment, repair/reconcile, repeat the failed verification
and obtain release-owner resumption. No generic “fix after launch” waiver for
integrity/security gates. Optional images/descriptions or tooling warnings may be
accepted only under their documented, narrow conditions.

## Rollback and recovery

Rollback is an incident decision, not an automatic script. First pause invitations
and new writes using verified hosting access controls as needed; preserve current
SQL/content/provider evidence before restoring anything. **Git revert does not undo
SQL, Sanity, DNS, mail, accepted orders or leaked content.**

| Case | Contain and recover | Verify before reopening / limitations |
| --- | --- | --- |
| A. Bad Vercel deployment | Route traffic to known-good **Production-configured** deployment using authorized Vercel rollback/alias workflow. If none exists, keep service protected/offline or use prior approved retail site. | Confirm commit, env, domain, APIs, auth and schema compatibility. Do not roll back below required security fixes or to Preview-bound artifact. Code rollback leaves all saved orders/imports intact. |
| B. Bad environment configuration | Restrict affected traffic/mail, compare to saved scope/secret-manager versions, restore correct values, rebuild/redeploy for public vars. Rotate only exposed credentials; account for session/review invalidation. | Recheck actual DB/dataset/role, AUTH_URL/site origin, sender/recipient, TLS/cookies and canonical output. Identify any data written/read/sent in wrong environment and reconcile; restoring config does not undo it. |
| C. Migration problem | Stop writes, preserve current DB and migration logs in restricted storage. DB owner inspects failed/partially applied DDL. Restore pre-migration state to **isolated replacement branch**, verify, then deliberately switch after approval; or apply a reviewed forward repair. | Verify all migration rows/tables/indexes/checks/grants and app reads. Never run reset/migrate dev/seed. `migrate resolve` only after reviewed evidence matches chosen state; no automatic down migrations. Reconcile post-backup transactions; invalidate stale sessions/tokens if restore resurrected them. |
| D. Bad catalog import/publication | Pause edits; keep/revert affected visibility false after explicit review. Compare current raw export to pre-import backup and permanent mapping; dry-run corrected existing-key file. If necessary restore into isolated dataset, inspect, then approved reconfiguration/rebuild or targeted repair. | Preserve catalogKeys and legitimate newer content. Reapplying old rows does **not delete extra products/categories** and may overwrite newer text/availability. Unexpected additions need separately reviewed exact-document cleanup; never regenerate keys. A timeout may have committed product transaction; categories-only outcome is possible. |
| E. Bad pricing import | Keep affected products/customer cohort unavailable; preserve current export/DB. Use pre-import export to prepare a corrective CSV against current tier/key identities; explicit blank cells for rows that need removing, fresh preview/removal acknowledgment. Restore DB only for broader corruption with full reconciliation. | Exact before/after key/tier/decimal comparison and fresh customer-tier view. Omitted rows are unchanged, so a partial old export is not a full undo. Orders keep original snapshots; changing ProductPrice does not revise accepted requests. |
| F. Bad customer import | Stop invitations; inspect committed IDs against source. Use supported customer disable action for affected CUSTOMER accounts (both active flags plus version/token revocation); correct individual identity/tier fields through reviewed UI. | No bulk undo/delete/update importer exists. Create-only reimport cannot repair. Hard deletion needs approved precise DBA plan respecting tokens/orders/FKs; preserve orders and evidence. Restore only with post-backup reconciliation. |
| G. Accidental invitation campaign | Stop further batches/operator access. Record affected accounts/outcomes without raw URLs; revoke affected access/sessions/tokens through supported customer disable actions or reviewed admin incident process. Inspect provider events; coordinate approved corrective communication separately. | **Email cannot be recalled.** Some committed in-flight sends can finish after revocation; delivered content may persist. Disabling invalidates tokens/sessions but does not erase a password already set. Wrong-recipient setup may require verified identity plus controlled password/account recovery before re-enable. No automatic apology/resend. |
| H. DNS/domain problem | Keep candidate protected and pause link emails. Compare recorded old DNS/alias config; restore only approved previous web records/aliases if necessary, preserving mail records. Follow actual provider guidance for certificate/verification issue. | Verify authoritative + client DNS resolution, TTL propagation, certificate, apex/www redirects and canonical/auth origins. Propagation is not instant. Existing emailed links remain tied to their origin; plan fresh approved links only after canonical domain stabilizes. |

Recovery from cross-environment writes or mail is also a potential privacy incident;
the incident owner determines necessary notifications. This runbook authorizes none.

## Final go/no-go checklist

- [ ] Release commit includes PR #18 fixes, closed CODE-01 and F01 (PR #35). Focused candidate
  checks pass; current advisory reachability reviewed on launch date.
- [ ] Domain/business facts/currency/recipients confirmed; no invented claims or values.
- [ ] Production and Preview DB/Sanity/secret/mail scopes independently verified;
  no operator/seed/test credential in app scope, no real customer data in Preview.
- [ ] Backup/restore rehearsal, owners, retention and acceptable recovery/data-loss
  windows recorded; permanent mapping and all private artifacts recoverable.
- [ ] All seven SQL migrations, 12 application tables, six enums, constraints,
  indexes and both enabled triggers verified. No sequences. Approved tiers and
  initial ADMIN provisioned without seed/fixtures. DBA verified exact effective
  runtime grants, TLS, operator separation and no migration-history access.
- [ ] 302 intended production product keys and 17 categories reconciled with source;
  exclusions and W515B/W515BC decision preserved; no Unit Cost/private prices in Sanity.
- [ ] Independently approved prices cover every enabled product in every launched
  tier; 22 Tier 2/Tier 1 gaps resolved or exact narrower release explicitly approved.
- [ ] Availability equals signed product matrix; optional content omissions accepted;
  current post-publication baseline backed up.
- [ ] Customer import exact/create-only/passwordless, active flags and tiers reviewed;
  import sent no email; no fake/test customer; campaign list/timing separately approved.
- [ ] Real HTTPS domain, redirects, cookies, login/logout, current authorization,
  token setup/reset, cache/origin behavior and configured Studio tested.
- [ ] Contact and setup/reset inbox/Spam/authentication tested with approved internal
  recipients; Resend sender/DNS/quota verified; ORDER_TO_EMAIL confirmed and smoke tested.
- [ ] Case-based order smoke saved once with the correct snapshot/reference and staff
  handoff. Approved tier templates or snapshot fallback verified. Confirm Excel
  download and attachment match, and staff can recover a failed export without resending.
- [ ] Staff can reconcile PENDING/FAILED notifications independently of Excel recovery.
- [ ] Public visibility and canonical slugs independently approved. Confirm new
  imports start hidden and review missing legacy flags individually. Compare the
  live sitemap against exactly `/`, `/contact`, `/fireworks-near-new-buffalo-mi`,
  `/wholesale`, `/products` and one URL per eligible public product. Verify
  HTTPS canonicals, OG and robots reference. Exclude redirects, filters and
  private routes. A catalog outage must fail the sitemap request. Recheck the
  complete set after recovery. Check Preview protection/noindex and private/admin/Studio access.
- [ ] Phone/tablet/desktop critical paths and real assets checked on deployed candidate.
- [ ] Monitoring staff present, rollback candidate/data recovery ready, go/no-go signed.

**Any unresolved required checkbox = NO-GO for the dependent release phase.**
Controlled infrastructure/bootstrap preparation may precede full client pricing
only with its own scoped approval and closed safety gates; it is not public-launch
approval. After 7C's OPS-01 tooling/rehearsal and 7D's configuration-manifest
completion, collect missing client inputs and complete the target sheet's pending
read-only dashboard checks. Separately authorize necessary infrastructure changes,
then migration/bootstrap only when their live gates pass.
