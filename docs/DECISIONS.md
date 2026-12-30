# Big Wicks Fireworks — Project Decisions Log

> `PROJECT.md`, `BRAND.md`, `CONTENT.md`, and `SEO.md` describe the current working state. This file records how the project got there and prevents older directions from resurfacing accidentally.

## Current priority

**Optimize for:**  
Close the gates documented by Milestone 7A's [production readiness audit](PRODUCTION-READINESS.md)
using the [authoritative launch runbook](LAUNCH-RUNBOOK.md). Milestones through
7C / PR #21 are merged; CODE-01 is closed and 7C completes OPS-01 tooling/rehearsal.
7D provides the [Production target sheet](PRODUCTION-CONFIGURATION.md); its live
dashboard ledger remains open and is the next operational action.
Preserve SEC-03, REL-01 and SEC-04 fixes. Production bootstrap execution and the
client/configuration/remaining operational gates still need separate authorization/evidence.

**Waiting on:**

- Confirmed staff order-notification inbox and currency wording
- Tier 1 per-product source, 22 unresolved Tier 2 prices, descriptions/images and availability review
- Real customer list and invitation timing
- Final production-domain / launch details

**Do not work on yet:**

- Live inventory / BoxHero integration
- Payment processing
- Full admin portal
- Full invoice/order-reconciliation system
- Major backend implementation that depends on a not-yet-final option

---

## Decision log

### 2026-12-29 — Public packaging and FAQ approval

Client approved public display of the existing Sanity `packing` field on product
cards and detail pages. Preserve supplier notation and hide missing/empty values;
use public content once for anonymous and authenticated visitors. This supersedes
the September 30 customer-only packing restriction. Wholesale pricing, tier
authorization, visibility, ordering and Excel infrastructure remain unchanged.
The demonstration FAQ now uses the client's approved in-store demonstration and
QR-code wording recorded in `CONTENT.md`. No schema/data changes or deployment.

### 2026-09-30 — Public catalog and product discovery

User authorized public catalog/detail routes, video support and authenticated
tier pricing on the same pages. Reuse Sanity content/identity and the existing
`available` flag for wholesale only. PR #32 corrections add independent
`publiclyVisible`: missing legacy values default visible; new Studio products
start hidden; explicit false hides public content without changing orderability.
Optional slug/video fields extend the current product schema. Curated homepage
images remain in `data/fireworks.ts`; categories explicitly select a homepage card
and links use actual category IDs. Packing was initially customer-only in website
responses; the December 29 approval above supersedes that restriction.
One shared public resolver supplies canonical slugs to the wholesale DTO, with no
extra content read. Public content and metadata never read SQL prices; authenticated
pricing delegates to the existing zero-input authorization service. Orders and
Excel templates/exports remain unchanged. Details: [PUBLIC-CATALOG.md](PUBLIC-CATALOG.md).

This supersedes earlier deferral of public product pages, not production rollout
authorization or outstanding client content/configuration verification.

---

### 2026-09-08 — Milestone 7D Production configuration manifest

**Source:** User's strict read-only infrastructure/configuration request; refreshed
`main` / `origin/main` at `7b4fa65`, merged PR #21.

**Decision:** Make [PRODUCTION-CONFIGURATION.md](PRODUCTION-CONFIGURATION.md) the
single environment/launch target sheet, with provider access classification,
Development/Preview/Production matrix, exact manual checks, evidence/verifier/phase
ledger, credential roles, backup/restore and hard STOP gates. Preserve working app,
bootstrap parser and release order. No provider mutation or application data query.

**Findings:** No authenticated provider connector/browser session or explicitly
authorized read-only Production SQL connection was available. Sanitized local
inspection identifies candidate Vercel project `bigwicks`; local Neon URL uses a
pooled endpoint and `channel_binding=require`. Its actual Development/Preview/
Production purpose remains unconfirmed. Exact endpoint/account/role and credential-
presence evidence belongs in the private launch ledger. These findings do not certify live
provider targets/scopes. No secret value was printed or copied; private files were
left unchanged. Final domain, Production SQL/Sanity targets and mail identities
remain unconfirmed.

**Policy:** Runtime least privilege is separate from temporary migration/bootstrap
operator capability. Bootstrap table locks require privileges on all nine tables,
not just SELECT/INSERT on tiers/users. Obtain a provider-issued direct connection
with approved certificate/hostname verification; mandatory unsupported security
options block execution. Preview has no recipient sandbox: mail key absent by
default, no real customer data. Operator import credentials/flags never persist in
Vercel app scopes. Local operator credential cleanup remains required.
Production must be built with Production NEXT_PUBLIC values; verify any promotion
actually creates the correct Production build.

**Outcome:** 7D manifest and verification plan complete; **A. CODE READY — BLOCKED
ON CLIENT / PRODUCTION CONFIG** remains. CONFIG-01/02 and OPS-02 are not closed.
Next: operator/client read-only dashboard target review and safe ledger sign-off,
then separately scoped configuration/provisioning work. No deploy, live mutation,
SQL/content inspection, import or email; no production readiness claim.

---

### 2026-09-08 — Milestone 7C guarded initial tier/ADMIN bootstrap

**Source:** User's OPS-01 tooling request; clean `Milestone-7C` and fetched main
at `6f0d880`, merged PR #20. No permission to connect to live environments.

**Decision:** Add a separate operator `db:bootstrap`; preserve the development seed.
Default read-only plan and explicit apply both require expected host/port/database,
exact parsed-target confirmation and `--allow-production`. Apply binds a SHA-256
reviewed plan to target/schema/TLS, normalized email, two exact tiers, ADMIN state,
observed state fingerprint and migration identity. No new permanent env controls:
only process-injected DATABASE_URL, without `.env` loading. No auth/mail secrets.

Use two hidden native Node TTY entries and the existing Argon2id helper. Re-read
initial state under PostgreSQL SHARE ROW EXCLUSIVE table locks at READ COMMITTED;
create two tiers and one active ADMIN/version 0/no Customer in one transaction.
Require all other tables empty, including LoginRateLimit. These brief locks protect
against concurrent operators and other writers; the operator needs approved lock
privileges as documented in the runbook. No advisory-only cooperation assumption.

Exact completed bootstrap is read-only, without password reset or prompt. Partial,
different or subsequently used state refuses. Lost-result recovery starts with a
dry-run; later ADMIN password recovery remains a separate reviewed procedure with
sessionVersion increment. No seed, email/token/customer/catalog/price work is added.

**Outcome:** OPS-01 tooling/rehearsal complete: 67 unit/disposable PostgreSQL tests,
lint/typecheck and actual Windows hidden-terminal smoke pass. All six migrations
were applied only to fresh local test clusters; no seed needed. Full evidence is in
[the 7C verification record](PRODUCTION-READINESS.md#7c-guarded-bootstrap-and-checks-actually-run).
Readiness remains **A. CODE READY — BLOCKED ON CLIENT/PRODUCTION CONFIG**.
Production target/ADMIN approvals, backups, permissions, reviewed plan and execution
authorization remain open. No merge, deployment, live service access or real email.

---

### 2026-09-08 — Milestone 7B public SEO acceptance completion

**Source:** User's CODE-01-only request; clean `Milestone-7B`, HEAD and fetched
origin/main at merged PR #19 `adb8fd1`.

**Decision:** Use page Metadata API canonical `/` on the homepage; retain contact's
`/contact`. Share existing URL parsing and `http://localhost:3000` fallback
through `config/seo.ts` for metadataBase, sitemap and robots. Preserve malformed-URL
failure and development fallback; approved final HTTPS origin is still a production
configuration gate. Sitemap contains only root/contact URL entries, with no arbitrary
dates or public wholesale data. Preserve every disallow and protected noindex rule,
all titles/descriptions/social metadata and Store JSON-LD facts.

Preview protection/noindex remains a Vercel verification gate. No hosting behavior
was established that justifies adding an application conditional; NODE_ENV does not
distinguish Preview from Production. No environment-dependent noindex introduced.

**Outcome:** CODE-01 resolved; **A. CODE READY — BLOCKED ON CLIENT/PRODUCTION CONFIG**.
Nine focused tests, lint, typecheck and isolated production build pass; Chromium/HTTP
verify fictional HTTPS canonicals, exact sitemap/robots, redirect exclusions and
anonymous utility/protected indexing behavior. Next omits the root canonical's
trailing slash; URL normalization verifies the equivalent root without changing
framework output. See the [7B verification record](PRODUCTION-READINESS.md#7b-checks-actually-run).
Client data, configuration, bootstrap, backups, staff operations and live verification
remain open. No merge, deployment, service access, data mutation or email.

---

### 2026-09-08 — Milestone 7A readiness and release order

**Source:** User's production-readiness/runbook request; clean `Milestone-7A`,
HEAD and fetched origin/main at PR #18 merge `1129cbf`.

**Decision:** Audit and documentation/example configuration only. No application
redesign, dependency updates or live writes. Record unmet homepage canonical/
sitemap acceptance requirements separately from completed security remediation.
Production tier/ADMIN provisioning has no safe existing command; require a
reviewed isolated rehearsal before production bootstrap, never development seed.
Preserve the 302-product resolved catalogKey mapping, exclusions and existing
W515B/W515BC decision. Partial pricing can be staged while hidden, but customer
release requires complete intended coverage or explicit client approval of a
narrower assortment/cohort. Customer import and invitation remain separate actions.

**Outcome:** B. NOT CODE READY — BLOCKERS IDENTIFIED for the narrow public SEO
acceptance gap; production/client/operations gates also remain open. No new
reachable critical/high application runtime security issue was established.
Read-only public advisories are dated evidence, not permanent clearance.
[LAUNCH-RUNBOOK.md](LAUNCH-RUNBOOK.md) is the one release/rollback sequence;
older launch-order examples and then-open security notes remain historical.
No deployment, import, production configuration, DNS change or real email in 7A.

---

### 2026-09-07 — Milestone 6E admin authorization at SQL boundaries

**Source:** User's SEC-04-only instruction. Clean `SEC-04-Fix`, HEAD, local main,
origin/main and read-only remote main agree on PR #17 merge
`c9c475bd3cca9900cccce9fda5064d7f71e3e732`.

**Decision:** Extract the existing customer-import admin lock into
`lockAdminActor(tx, { id, sessionVersion })`. Customer create/edit/status and each
individual/bulk setup-token claim now acquire and validate the actor first, holding
its SHARE row lock until SQL commit/rollback. The check requires a present, active
ADMIN, the authenticated session version and no Customer association. Customer
import reuses the helper without changing its transaction; pricing confirmation
already has equivalent protection and stays unchanged. Reads retain request guards;
there are no admin order mutations. No schema migration is needed.

Authorization linearizes at the successful locked recheck; protected effects become
durable only at commit. Revocation that locks first blocks the operation. An
authorized operation that locks first may commit before the waiting revocation.
Setup-token insertion remains REL-01's state claim under the recipient lock. No
actor/recipient SQL lock spans Resend. Later revocation cannot cancel an accepted
provider operation or a committed claim. A blocked bulk claim reports the changed
administrator session, skips later recipients and preserves earlier acceptance.

Target email/access/session/token/role/tier/uniqueness behavior, setup/reset and
contact quotas are preserved. Lock ordering, evidence and residual release gates:
[Milestone 6E remediation record](SECURITY-REMEDIATION.md#milestone-6e-admin-revocation-consistency--sec-04).
No production configuration, remote data, real email, merge or deployment.

---

### 2026-09-07 — Milestone 6D invitation state claims

**Source:** User's REL-01-only instruction. Clean `REL-01-Fix`, local main,
origin/main and read-only remote main verification agree on PR #16 merge
`c07c33f67c834da17e203290e0cf77a6785e8988`.

**Decision:** Use existing User/AccountToken state without a migration. Both
individual and bulk invitations carry a server-only SHA-256 review fingerprint
covering identity/email/role/password-set/active/session state and the latest setup
token's identity/lifecycle. Compare it after locking User, then consume existing
quotas and supersede/insert in that same transaction. Insertion is the claim's
linearization point, durable at commit. Latest-token creation time increases under
the lock so transaction-start clocks cannot hide a newer token behind an older row.

Bulk retains its encrypted aggregate snapshot, same-preview replay guard, per-row
checks and sequential external side effects. Individual sends perform a fresh SQL
review within the existing action, including the existing disabled-account policy.
Stale callers return not-attempted wording, spend no send quota and cannot supersede
the winner. Fresh reviewed resends remain possible after acceptance or failure.
Global quota admission remains spent when the shared recipient cap rejects;
provider failures are not refunded. SQL insertion failures roll back quota/token
changes together. Resend occurs outside SQL transactions; short locked finalization
and cleanup keep the reviewed lifecycle consistent and failed tokens unusable.

This is one claim per reviewed state, not exactly-once inbox delivery. Fresh review
of a newly committed token can intentionally supersede an in-flight provider call;
already accepted mail cannot be recalled. SEC-04's acting-admin semantics remain
unchanged and open. Contact work, dependency remediation, imports and release
gates remain separate. No real mail, remote data/settings, deployment, push or merge.

**Evidence and limitations:** [Milestone 6D remediation record](SECURITY-REMEDIATION.md#milestone-6d-invitation-concurrency--rel-01).

---

### 2026-09-07 — Milestone 6C public contact abuse protection

**Source:** User's Milestone 6C instruction. HEAD, local main, origin/main and a
read-only remote main check agree on PR #15 merge
`eba664ea4be5a2dfdcd6b5158cdac0fc53100c60`.

**Decision:** Reuse atomic PostgreSQL/HMAC buckets: 30 contact attempts per hour
globally, then three per validated, trimmed, lowercased email per 15 minutes.
Global-first evaluation also bounds new identity rows. Invalid/honeypot bodies
do no database work. Contact traffic runs the shared expired-row cleanup after
global admission, independent of login traffic. Any limiter/cleanup failure
blocks mail. Accepted attempts retain unique idempotency keys; transport failure
does not refund quota. Resend uses a ten-second AbortSignal timeout and safe logs.

No trusted source IP is established at this application's boundary; forwarding
headers are not identities. Live ingress/WAF source throttling and direct-action
coverage remain production gates. Application throttling is not DDoS protection
or a guarantee of availability/spam prevention. REL-01 and SEC-04 remain open;
dependencies and other application flows are outside this change.

**Evidence and limitations:** [Milestone 6C remediation record](SECURITY-REMEDIATION.md#milestone-6c-public-contact-abuse-protection).
No real mail, remote data/settings, deployment, push or merge.

---

### 2026-09-07 — Milestone 6B framework security remediation

**Source:** User's Milestone 6B instruction; current main verified at audit merge
`032128b6b2a87005070714322ebd5243660c1719`.

**Decision:** Pin stable Next.js and eslint-config-next 16.3.4, selected after
checking current official releases/advisories. Update only their necessary
dependency tree and required compatibility surfaces. Do not enable experimental
caching/navigation or implement SEC-03, REL-01 or SEC-04 in this patch.

**Evidence and remaining gates:** [Dated remediation record](SECURITY-REMEDIATION.md).
The original [security audit](SECURITY-AUDIT.md) is preserved unchanged. No push,
merge, deployment, real email or live data/configuration change is authorized here.

---

### 2026-09-07 — Non-production catalog onboarding completed

**Source:** User confirmation before PR #13 merge, after Milestone 5B implementation.
**Current status:** Sanity `sim96pgy` / `development` contains 302 real Big Wicks
products and 17 real categories; catalog import verification returned 302 unchanged /
0 new / 0 updates / 0 errors. Preview Postgres contains 280 real Tier 2 ProductPrice
rows, with 22 Tier 2 prices unresolved/blank. Tier 1 has 0 prices pending the client
source. All 302 products remain `available=false`; descriptions and images are missing.

No production Sanity catalog import, production Postgres pricing import, real
customer import or real customer invitations have occurred. See
[current onboarding status](ONBOARDING.md#current-status).

**Supersedes:** Earlier blanket deferrals of real catalog/pricing imports.
Earlier dated implementation and verification notes retain their historical scope;
their no-remote-write statements do not describe the current non-production state.

---

### 2026-09-07 — Milestone 5B bulk customer onboarding

**Source:** User; milestones through 5A.2 complete and merged.

Use ADMIN-only create-only CSV import, required customer numbers, existing email
normalization and exact current tier names. No passwords or roles in files, no
overwrites, no import-triggered email. Encrypt ten-minute previews bound to the
admin/session and SQL snapshot; confirm with SERIALIZABLE all-or-nothing creation.
Reuse individual creation invariants. Imported active flags agree; passwords stay null.

Invitation selection/review/confirmation is separate, active/passwordless CUSTOMER
only for bulk. Choose 25 recipients per batch, sequential 600 ms pacing, existing
AccountToken delivery guarantees and per-recipient limits, a 100/hour bulk global
cap and atomic replay guard. This keeps the initial ~50 recipients to two batches
and bounds synchronous work without adding jobs. Individual disabled-account
setup policy stays unchanged. Interrupted/partial batches need fresh status review.
No schema/dependency/env changes, real data, real email or deployment. Operational
details and deferred hosting/delivery verification: `docs/ONBOARDING.md`.

---

### 2026-09-07 — Milestone 5A.1 confirmed BoxHero and case model

**Source:** User request and read-only inspection of the supplied workbook.
**Status:** Implemented locally; remote migration/import remains deferred.

Item Number is customer-facing SKU; catalogKey remains permanent identity.
Item Name/Type/Brand/Packing map to public product content. Brand/packing are
optional. Customers order full cases; Selling Price is Tier 2 case price. Unit
Cost is confidential internal case cost and is discarded, never a tier price.
Inventory counts are diagnostic only; mapped visibility starts false. No live
BoxHero integration exists. Tier 1 is cheapest; higher ranks indicate more
expensive groups, with prices independently supplied per product and no formula.

Use unique positive PricingTier ranks, dynamic tier columns and CSV headers
`price:<rank>:<exact name>`. Require all configured columns; resolve SQL identities
server-side and reject stale tier metadata before confirmation. New nullable
brand/packing order snapshots keep historical requests readable. The operator
mapper supports bounded XLSX/CSV, reviewed category mapping and source-bound row
fixes/exclusions/acknowledgements. It never silently merges, deletes, rounds,
publishes, derives Tier 1 prices or writes remote data. Workbook contents stay
untracked; fixtures are fictional. Migration/limitations: ONBOARDING/CATALOG docs.

**Supersedes:** Exactly-two-tier logic, unconfirmed case semantics, absent source
format and the original eight-column onboarding/private-pricing headers.

---

### 2026-09-07 — Milestone 5A canonical catalog onboarding

**Source:** User / Veriq; milestones through 4A are complete and merged.
**Status:** Implemented locally; real client spreadsheet and remote apply deferred.

Use operator CLI tooling, not an application endpoint. Prepare validates a strict
eight-column canonical CSV, generates only missing UUIDv4 catalogKeys and preserves
the resolved identity mapping. Emit a spreadsheet-safe CSV for the existing admin
pricing workflow. Private prices never enter Sanity mutations or direct SQL writes.
Import defaults to a read-only plan, matches products only by catalogKey and rejects
ambiguous keys/categories, SKU collisions, malformed identities and drafts/releases.
Category names match via normalized name; ordinary document IDs come from Sanity.
Missing categories commit first, followed by one revision-guarded product transaction.
Document category-only partial outcomes and require one operator with edits paused.

Require explicit project/dataset, reviewed plan hash and exact target confirmation.
All targets are production-guarded unless explicitly designated non-production;
production additionally requires an environment acknowledgement and CLI flag.
Only CLI code reads the write token. Files live in ignored `data/onboarding/` and
are never overwritten. Tests use fictional in-memory/CLI fixtures with no remote
writes. Images, customer import, real data, deletion and deployment stay deferred.
Full contract, commands and limits: `docs/ONBOARDING.md`.

**Supersedes:** Deferral of developer product-import tooling. Actual client mapping
and production onboarding still require later data and explicit authorization.

---

### 2026-09-06 — Milestone 4A managed Website Ordering

**Source:** User / Veriq; Milestones 1 through 3C complete and merged.
**Status:** Implemented locally; no deployment or remote writes.

The Website Ordering option is authorized for this milestone. Customers select
quantities, review current server values and explicitly submit an order request.
Big Wicks handles availability questions, substitutions, finalization, payment,
invoicing and fulfillment afterward. No stock reservation or completed-purchase
claim is introduced. Currency/unit wording remains neutral until confirmed.

Persist immutable customer/tier/product/money snapshots in new Order/OrderItem
models, with SUBMITTED as the only order status. Revalidate current customer access,
tier, unambiguous published availability and exact prices in the final service.
Use BigInt integer cents and decimal SQL columns. A sealed 15-minute server review
binds intent/current snapshot to user/customer/session version. Meaningful changes
require refreshed review; `(customerId, submissionId)` uniqueness prevents duplicates.
All parent/item writes use one serializable transaction with bulk item insertion.

Use a local quantity map, 0–999 per product and at most 250 selected products.
Shared SQL limiting bounds review/submission attempts to 30/minute per user;
transactional counting permits 10 saved requests/hour per customer. Add only
ownership-protected individual customer confirmations and ADMIN list/detail views
(50/page); Orders belongs in internal ADMIN navigation, not the public navbar.

After persistence, attempt plain-text Resend notification using existing verified
ACCOUNT_FROM_EMAIL/RESEND_API_KEY and new, initially unset ORDER_TO_EMAIL. Record
PENDING/ACCEPTED/FAILED separately; acceptance is not inbox delivery. Failed or
uncertain notification leaves the order saved and visible for manual staff handoff.
No automatic queue, resend UI, customer history/editing, admin repricing,
fulfillment/payment/inventory workflow or real imports are added. Cross-system
Sanity/SQL timing and direct-mail limitations are detailed in `docs/ORDERING.md`.

**Supersedes:** Deferral of Website Ordering beyond the catalog/pricing milestones.
Excel ordering remains out of this implementation.

---

### 2026-09-06 — Milestone 3C admin pricing operations

**Source:** User / Veriq; Milestones 1, 2A, 2B, 3A and 3B complete and merged.
**Status:** Implemented locally; no deployment or remote writes.

Use `/admin/pricing` for an ADMIN-only completeness/audit table and a bulk CSV
workflow: Sanity catalog → private export → spreadsheet editing → validation and
preview → explicit confirmed PostgreSQL update → customer refresh. Product identity
is immutable catalogKey; SKU/name/category/availability remain Sanity context.
Blank price cells mean no price, with separate acknowledgment for deletions.
Omitted products are unchanged; Tier 1 and Tier 2 are independent exact decimals.

Use the small `csv-parse@7.0.2` sync parser for correct quoted/multiline CSV under
256 KiB, 500-product and 4,096-character record limits. Keep raw uploads in memory
only. AES-256-GCM previews expire in ten minutes and bind normalized prices and a
snapshot hash to the admin/session version using domain-separated `AUTH_SECRET`.
No staging table, new secret, Redis or object storage is needed. Confirmation
reauthorizes, reads current Sanity and SQL, rejects stale/tampered previews and
applies removals/bulk upserts in a serializable transaction. No automatic retries.
Separate Sanity/SQL systems cannot provide one distributed atomic content snapshot.

Internal admin navigation includes Customers, Pricing, Catalog Studio, Public
website and POST Sign out. Every pricing boundary independently calls requireAdmin;
the public navbar and customer catalog/auth rules are unchanged. Tests use only
isolated PostgreSQL and intercepted fictional catalog content. Manual price-edit
forms, real product/pricing imports, currency/unit confirmation, ordering,
inventory, payments, history and announcements remain deferred. Details and
verification: `docs/CATALOG.md`.

**Supersedes:** Deferral of admin price-management/export/import beyond 3B.

---

### 2026-09-06 — Milestone 3B protected catalog browsing

**Source:** User / Veriq; Milestones 1, 2A, 2B and 3A complete and merged.
**Status:** Implemented locally; no deployment or remote writes.

Keep `/portal` CUSTOMER-only and call the existing zero-input catalog service on
the server. Pass only authorized current-tier DTOs to a small client browsing UI.
Search/filter/name and price sorting run locally; no new pricing endpoint, identity
inputs or shared protected cache. Price sorting compares exact decimal strings.
Currency/unit meaning remains unconfirmed, so no USD/$ or case/pack label is assumed.

Use dense responsive cards in existing Big Wicks colors/fonts, native labeled
controls and explicit empty/failure/missing-image states. Next Image uses a bounded
Sanity CDN loader on the normalized URL. Keep auth and database architecture intact;
no dependencies, migrations or application environment variables are needed.

The developer reports existing fictional preview products/prices and a clean audit.
Automated tests use an isolated database and mocked content/images; no remote data
is changed. Price management, real catalog import, ordering/quantities, inventory,
payment, history and announcements remain deferred. Details: `docs/CATALOG.md`.

**Supersedes:** Directions that deferred customer browsing beyond Milestone 3A.

---

### 2026-09-06 — Milestone 3A catalog/pricing responsibility and identity

**Source:** User / Veriq; Milestones 1, 2A and 2B are complete.
**Status:** Active; implementation local only.

Sanity owns non-secret product content, category references, images and manual
visibility. PostgreSQL owns customers, tiers and private decimal ProductPrice rows.
Auth.js retains session authentication. No wholesale price fields belong in Sanity.

Generate a UUID catalogKey once per product, keep it read-only in Studio, validate
uniqueness/published-key immutability and disable product duplication. SKU/name
edits preserve identity. API writers can bypass Studio guards, so the service
rejects ambiguous keys and a read-only audit detects drift; no cross-system FK
is claimed. A new migration adds ProductPrice with composite key, tier FK and
nonnegative finite NUMERIC(12,2) price. No product content is duplicated in SQL.

Embed Studio at `/studio`, protected by ADMIN and Sanity's own editor permissions.
Use a public content dataset with no read token. Missing configuration must not
break builds. Server catalog reads take no customer/tier inputs, independently
authenticate the customer, join only current-tier prices, and use no shared cache
or CDN. Missing/invalid prices and ambiguous identities are omitted; unavailable
content is excluded. Optional content degrades gracefully. Details: `docs/CATALOG.md`.

No real Sanity project/data creation, preview/production writes or deployment.
No final catalog UI, duplicate custom product CMS, ordering/Excel, inventory,
payments or announcements. Currency/unit meaning and real import format remain
unconfirmed; tests use explicitly fictional fixtures only.

**Supersedes:** Earlier placeholders that left product content ownership or the
cross-system identity undefined. The client ordering-option decision remains open.

---

### 2026-09-06 — Milestone 2B secure setup and customer password reset

**Source:** User / Veriq; Milestones 1 and 2A are complete and merged.
**Status:** Active; implemented locally, no deployment or environment data changes.

Add a dedicated digest-only AccountToken model in a new migration. Setup links last
24 hours; reset links last one hour. Tokens are single-use and bound to the current
sessionVersion and a server-selected purpose. New links supersede older links of
the same purpose; password changes, normalized login-email changes and account-access
changes invalidate all outstanding account links. Setup/reset preserve both active
flags and increment sessionVersion transactionally.

Staff explicitly send invitations only to provisioned, passwordless CUSTOMER users.
Public reset is CUSTOMER-only for identities with a password and a Customer record;
disabled customers can change passwords but remain unable to sign in. Admin recovery
remains a controlled operational task, not a public reset endpoint.

Reuse Resend with ACCOUNT_FROM_EMAIL and canonical AUTH_URL. A token is unusable until
email acceptance is recorded. Delivery failures require a fresh issue; never report
confirmed success on failure. Reset request responses are generic and independent
of account eligibility, with lookup/delivery scheduled using Next.js after(). All
limits use PostgreSQL buckets, not process memory. Details are in `docs/AUTH.md`.

No default passwords, public registration, products, catalog, pricing implementation,
ordering or unrelated public-site changes. No real test emails, production/preview
data changes or deployment. Sender/domain configuration, live deliverability and
production provisioning remain separate release work.

**Supersedes:** Milestone 2A's temporary deferral of setup and reset flows.

---

### 2026-09-06 — Milestone 2A customer management and account-setup boundary

**Source:** User / Veriq; Milestone 1 is deployed and manually verified by the user.
**Status:** Active

Implement only staff customer list/create/edit, enable/disable and Tier 1/Tier 2
assignment. New identities may have a null password hash and cannot authenticate
until a later secure setup flow stores a real password. Never generate default
passwords or send invitations in this pass.

Account-access mutations set User.active and Customer.active together and increment
sessionVersion in one transaction. Re-enabling cannot restore old sessions. Normal
business/tier edits preserve sessions; changing the normalized login email revokes
them. Every mutation checks requireAdmin independently and verifies target records.

Apply the new nullable-hash migration only to isolated test databases during this
pass. Do not deploy or modify preview/production data. Implementation details and
Milestone 2B requirements are recorded in `docs/AUTH.md`.

**Supersedes:** Earlier sequencing that deferred the shared admin customer controls.

---

### 2026-09-06 — Start internal build before final sign-off

**Source:** User / Veriq  
**Status:** Active

**Decision:**

Begin productive work now because the project is highly likely to proceed. Use the time first on project documentation and public-site architecture/refinement rather than prematurely committing to backend scope that may still change.

**Affected areas:**

- Project-wide
- Documentation
- Site architecture
- Development sequencing

**Implementation notes:**

- Establish `/docs` source-of-truth files.
- Preserve the existing Next.js-specific AGENTS rule.
- Carve/refine the marketing site next.
- Keep the project portal-ready.

**Supersedes:** None

---

### 2026-08-25 — Constrain customer ordering to a managed request workflow

**Source:** Client discussion relayed by user / Veriq  
**Status:** Active

**Decision:**

The intended online-ordering concept is not a full ecommerce, payment, inventory, invoicing, or IMS replacement. Approved customers may view protected pricing and enter quantities; if the managed ordering option is selected, the site submits an order request and Big Wicks staff finalize availability, substitutions, final amount, invoice, and fulfillment outside the website.

**Affected areas:**

- Authentication
- Catalog
- Pricing
- Orders
- Scope
- Security

**Implementation notes:**

- Approximately 200 products.
- Approximately 50 initial customers.
- Two pricing tiers.
- Prices hidden until authentication.
- No public self-registration in the current concept.
- No payment processing.
- No BoxHero integration.
- No live inventory promise.
- No full admin panel in the currently discussed managed-ordering scope.

**Supersedes:** Earlier exploratory ideas that drifted toward a broader inventory/admin/ecommerce system.

---

### 2026-08-23 — Preserve two functional proposal levels

**Source:** User / Veriq  
**Status:** Active pending final client selection

**Decision:**

Present a simpler customer-portal/manual-ordering level and a more involved managed online-order-submission level as distinct choices. Do not make the more complex option appear artificially necessary.

**Affected areas:**

- Scope
- Proposal
- Architecture
- Development sequencing

**Implementation notes:**

- Shared foundation can include account login, protected catalog, and customer-specific pricing.
- Managed submission adds persistence/order request creation and notification.
- Functionality unique to the more complex option should not be built merely because it may increase project value.

**Supersedes:** Any assumption that only the most complex option should be proposed.

---

### 2026-08-21 — Establish current public-site visual direction

**Source:** User / Veriq design work  
**Status:** Active

**Decision:**

Use Big Wicks' real storefront/interior imagery and a bold black/off-white/red visual system. The current typography uses Barlow for body/UI and Roboto Condensed for headings.

**Affected areas:**

- Brand
- Homepage
- Responsive design
- Assets

**Implementation notes:**

- Avoid generic AI-site styling.
- Keep the physical store and selection central to the retail experience.
- Portal UI should inherit the Big Wicks identity without becoming a marketing-heavy dashboard.

**Supersedes:** Earlier generic/template directions.
