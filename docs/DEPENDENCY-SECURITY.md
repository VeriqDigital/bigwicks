# F01 dependency remediation

Reviewed 2026-12-30 against `e24c993` on `main`. The counts below come from fresh
npm registry audits of the original and proposed lockfiles. They count packages,
including affected parents. Multiple advisories can apply to one package.

| Audit scope | Before critical / high / moderate | After critical / high / moderate |
| --- | --- | --- |
| Production (`--omit=dev`) | 3 / 19 / 18 | 0 / 0 / 10 |
| All dependencies | 3 / 24 / 27 | 0 / 0 / 10 |

Both final installed-tree audits also passed `--audit-level=high`. The default
threshold still reports the moderate findings below. Recheck at release because
registry data changes and npm does not cover every vendored or native component.

## Security decisions

| Dependency path | Applicability and change |
| --- | --- |
| Next.js and eslint-config-next | Both move from 16.3.4 to [16.5.3](https://github.com/vercel/next.js/releases/tag/v16.5.3) on the [supported 16.x line](https://nextjs.org/support-policy). Checked the [framework advisories](https://github.com/vercel/next.js/security/advisories), including the December 15 fixes, separately from npm. The application uses App Router, [Server Actions](https://github.com/advisories/GHSA-p3m5-59mp-jv5r) and image optimization. No application use of `next/og` ImageResponse or `use cache` functions returning typed arrays was found. |
| Next → Sharp | Next requests `^0.35.6`. The lock resolves 0.35.6, including Windows and Linux x64 packages. This clears the [0.35.5 security floor](https://github.com/advisories/GHSA-wq5f-xc86-pv6w). SVG optimization remains disabled by default, limiting the [SVG-specific risk](https://github.com/advisories/GHSA-2464-fhr4-w9xw). |
| Input validation and spreadsheets | [Zod](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) moves to 4.6.7. ExcelJS 4.4.0 requests unzipper ^0.10.11. A scoped 0.12.5 override addresses [archive extraction](https://github.com/advisories/GHSA-2756-j7rr-9464) outside that pre-1.0 range. Order sheets use in-memory `xlsx.load` in `lib/order-sheets/runtime/workbook.mjs`. No extraction to a customer-selected directory was found. Existing archive limits, worker isolation and ExcelJS UUID pin remain. |
| Sanity and Studio | Refreshing the CLI removes vulnerable css-select, domutils, css-what and es-toolkit paths. The new CLI build peer requires Sanity 6.25+ on v6, so Studio moves to 6.28.2. React and React DOM 19.3.1 satisfy Portable Text editor 8.3.0. No content API, dataset or access changes. |
| Development servers and process execution | [Vite](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) appears in the production tree through Studio tooling. It moves to 8.4.6 with Vitest and its mocker at 5.1.2. [cross-spawn](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) resolves to 7.1.2. Neither a public Vite server nor customer-controlled Windows batch invocations are part of the application. Keep development servers private. |
| CLI, parsing and networking | Refresh adm-zip, tar, brace-expansion, DOMPurify, parse5, source-map-js, undici, fast-uri and semver within upstream dependency trees. Override the module federation DTS plugin's pinned ws with 8.23.4 and @vercel/frameworks' pinned js-yaml and smol-toml with 3.15.3 and 1.9.1. These pins apply only under the named parents. |
| Prisma tooling | Align CLI, client and PostgreSQL adapter at 7.10.1, bringing in deepmerge-ts 8.0.2. Scope effect 3.22.6 to @prisma/config and mysql2 3.27.0 to Prisma to replace vulnerable exact pins. The application uses PostgreSQL. No MySQL service, schema change or migration is needed. |

Remove each override when its parent accepts a patched version and repeat the
clean install, audit, peer checks and affected tests. No forced audit fixes or
direct major-version changes were used.

## Remaining advisories

Both scopes report the same two moderate advisories on one installed copy of
`minimatch@10.2.6`, plus nine affected parent packages. The path is
`sanity → @sanity/cli → @oclif/core@4.14.0 → minimatch`.

* [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249)
  affects resource usage for hostile glob patterns. The fix starts at 11.0.1.
  The oclif plugin loader matches dependency names against package plugin
  patterns in `lib/config/plugin-loader.js`. Only run the CLI with trusted
  project files and plugins.
* [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)
  affects literal matching through `escape()`, fixed in 11.0.8. The loader
  calls `minimatch()` directly. No application use of this copy's escape
  function or request-controlled CLI pattern was found.

**Disposition** — Track the next compatible Sanity CLI / oclif update. Recheck
before release and whenever CLI usage changes. oclif requires `^10.2.5` and
neither fix is available on that line. Avoid forcing v11 into oclif or accepting
npm's suggested Sanity downgrade to 5.14.1. Reassess immediately if untrusted
input reaches plugin discovery. The separate ESLint copy resolves to 11.0.31.
None of the 39 Next file traces in the configured local build listed oclif or
its nested minimatch. The traces referencing minimatch used 3.1.5 and 5.1.9.

## Verification

Windows x64, Node 24.20.0 and npm 11.19.0. Clean `npm ci --ignore-scripts`
with the Prisma engine setup run separately. `npm ls --all` passed. Tests used
isolated source copies, disposable loopback PostgreSQL, fictional accounts and
intercepted catalog and email traffic. Font responses were stubbed.

* `node tests/security/run.mjs` with `lint`, `typecheck` and `unit` passed,
  including route types, Prisma generation and 460 unit tests.
* `node tests/security/run.mjs integration` applied all seven migrations locally
  and passed 736 tests including the unit suite, concurrency, invitation, contact
  and administrator revocation checks. Production builds passed with and without
  catalog configuration. The unconfigured run passed 33 browser tests and
  deferred 41. The configured run passed 49, including the deferred cases.
  All five ordering scenarios passed in both Chromium and Firefox, covering
  replay, lost responses, changed prices, unavailable products, notification
  failure, order ownership and a 200-product catalog.
* `node tests/security/run.mjs contact` passed six configured browser checks
  and the separate missing-mail-configuration case.
* `node tests/security/run.mjs focused <configured-build-directory>` passed 33
  database and security tests plus nine HTTP/browser checks. Its single skipped
  missing-mail case passed above. These checks covered origins, order ownership,
  revoked access, mocked Studio login, WebP output, AVIF round trips and blocked
  remote images. The original image test expected 400 for a missing local file.
  Next 16.5.3 propagates the source 404 before decoding. The updated test
  asserts that exact response and separately requires 400 for an HTML source.
* `node tests/bootstrap/run.mjs` passed 98 bootstrap and administrator checks.
* `node tests/seo/verify.mjs` passed its production build and checks for public
  pages at 390, 768 and 1440 px, metadata, protected routes and token headers.

Counts overlap. The isolated workspaces triggered Next's nested lockfile warning.
Vite also warned about a future config loader change. Neither blocked these runs.

An additional synthetic XLSX round trip passed ten times per version with
ExcelJS `xlsx.load` on both unzipper 0.10.14 and 0.12.5. The unused streaming
`WorkbookReader` could fail reading sheet metadata with either version.
Recheck this before adopting that API. No application code uses it.

## Release checks

1. Install the committed lockfile on Node 24 with optional platform packages.
   Regenerate Prisma, rebuild from a clean cache and check `npm ls next sharp`
   and `node -p "require('sharp').versions"` on the target. Local Sharp 0.35.6
   loaded libvips 8.18.8 and librsvg 2.63.4. A Linux lock entry alone cannot
   verify the deployed binary.
2. Repeat both audit gates, exercise the image endpoint and verify authenticated
   rich-text and image editing with a disposable Studio project. The mocked
   tests cannot establish real provider permissions or successful editing.
3. After an approved rollout, monitor image errors, Server Action failures and
   order confirmation or spreadsheet errors. Revert to a known-good artifact
   if necessary and reassess advisory exposure before serving an older build.
   This change requires no environment, data or infrastructure changes.
