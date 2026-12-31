import { Client } from "pg";
import { afterAll, beforeAll, expect, it } from "vitest";

const db = new Client({ connectionString: process.env.DATABASE_URL });
beforeAll(async () => { await db.connect(); });
afterAll(async () => { await db.end(); });

const privileges = {
  User: "SELECT INSERT UPDATE",
  Customer: "SELECT INSERT UPDATE",
  PricingTier: "SELECT",
  ProductPrice: "SELECT INSERT UPDATE DELETE",
  AccountToken: "SELECT INSERT UPDATE",
  Order: "SELECT INSERT UPDATE",
  OrderItem: "SELECT INSERT",
  LoginRateLimit: "SELECT INSERT UPDATE DELETE",
  OrderSheetVersion: "SELECT INSERT",
  OrderSheetActive: "SELECT INSERT UPDATE",
  OrderSheetDraft: "SELECT INSERT DELETE",
  OrderExport: "SELECT INSERT UPDATE",
  _prisma_migrations: "",
};

it("has only the documented effective permissions and no membership or ownership", async () => {
  const { rows } = await db.query(`
    SELECT current_user AS login, rolsuper, rolcreatedb, rolcreaterole, rolreplication, rolbypassrls, rolinherit,
      EXISTS (SELECT FROM pg_auth_members WHERE member = r.oid) AS member,
      has_database_privilege(current_database(), 'CONNECT') AS connect,
      has_database_privilege(current_database(), 'CREATE, TEMPORARY') AS database_write,
      has_schema_privilege('public', 'USAGE') AS usage, has_schema_privilege('public', 'CREATE') AS create,
      EXISTS (SELECT FROM pg_namespace WHERE nspname = 'public' AND nspowner = r.oid) AS schema_owner,
      EXISTS (SELECT FROM pg_database WHERE datname = current_database() AND datdba = r.oid) AS database_owner
    FROM pg_roles r WHERE rolname = current_user`);
  expect(rows).toEqual([{
    login: "big_wicks_runtime", rolsuper: false, rolcreatedb: false, rolcreaterole: false,
    rolreplication: false, rolbypassrls: false, rolinherit: false, member: false,
    connect: true, database_write: false, usage: true, create: false, schema_owner: false, database_owner: false,
  }]);
  const tables = await db.query(`
    SELECT relname, relowner::regrole::text AS owner,
      (SELECT string_agg(p, ' ' ORDER BY ordinal) FROM unnest(ARRAY[
        'SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'
      ]) WITH ORDINALITY AS perms(p, ordinal) WHERE has_table_privilege(c.oid, p)) AS rights
    FROM pg_class c WHERE relnamespace = 'public'::regnamespace AND relkind = 'r'`);
  expect(tables.rows.every(row => row.owner === "bw_operator")).toBe(true);
  expect(Object.fromEntries(tables.rows.map(row => [row.relname, row.rights ?? ""]))).toEqual(privileges);
});

it("verifies enum labels and usage, no sequences, validated constraints and enabled triggers", async () => {
  const enums = await db.query(`
    SELECT typname, string_agg(enumlabel, ' ' ORDER BY enumsortorder) AS labels,
      has_type_privilege(t.oid, 'USAGE') AS usage
    FROM pg_type t JOIN pg_enum e ON e.enumtypid = t.oid
    WHERE typnamespace = 'public'::regnamespace GROUP BY t.oid`);
  expect(enums.rows.every(row => row.usage)).toBe(true);
  expect(Object.fromEntries(enums.rows.map(row => [row.typname, row.labels]))).toEqual({
    Role: "ADMIN CUSTOMER", AccountTokenPurpose: "ACCOUNT_SETUP PASSWORD_RESET",
    OrderStatus: "SUBMITTED", OrderNotificationStatus: "PENDING ACCEPTED FAILED",
    OrderExportState: "PENDING GENERATING READY FAILED", OrderExportKind: "TEMPLATE SNAPSHOT",
  });
  const sequences = await db.query("SELECT relname FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind = 'S'");
  expect(sequences.rows).toEqual([]);
  const constraints = await db.query(`
    SELECT conname, contype, convalidated, conrelid::regclass::text AS target
    FROM pg_constraint WHERE connamespace = 'public'::regnamespace`);
  expect(constraints.rows.every(row => row.convalidated)).toBe(true);
  const primaryKeys = constraints.rows.filter(row => row.contype === "p").map(row => row.target.replaceAll('"', ""));
  expect(primaryKeys.sort()).toEqual(Object.keys(privileges).sort());
  expect(constraints.rows.filter(row => row.contype === "f")).toHaveLength(15);
  expect(constraints.rows.filter(row => row.contype === "c")).toHaveLength(10);
  const names = constraints.rows.map(row => row.conname);
  expect(names).toEqual(expect.arrayContaining([
    "ProductPrice_nonnegative_finite_price", "PricingTier_rank_positive", "Order_total_valid",
    "OrderItem_quantity_valid", "OrderItem_amounts_valid", "OrderSheetVersion_original_check",
    "OrderSheetDraft_original_check", "OrderSheetActive_revision_check", "OrderExport_bytes_check",
    "OrderExport_check", "OrderSheetActive_versionId_tierId_fkey", "OrderExport_templateId_fkey",
    "OrderExport_orderId_fkey", "OrderSheetVersion_id_tierId_key",
  ]));
  const indexes = await db.query(`
    SELECT indexrelid::regclass::text AS name FROM pg_index
    WHERE indisunique AND indisvalid AND indrelid IN (
      SELECT oid FROM pg_class WHERE relnamespace = 'public'::regnamespace
    )`);
  expect(indexes.rows.map(row => row.name.replaceAll('"', ""))).toEqual(expect.arrayContaining([
    "User_email_key", "Customer_userId_key", "Customer_customerNumber_key", "PricingTier_name_key",
    "PricingTier_rank_key", "AccountToken_tokenHash_key", "Order_reference_key",
    "Order_customerId_submissionId_key", "OrderItem_orderId_catalogKey_key", "OrderSheetActive_versionId_key",
    "OrderSheetActive_versionId_tierId_key",
  ]));
  const triggers = await db.query(`
    SELECT tgname, tgrelid::regclass::text AS target, tgenabled, tgtype, tgfoid::regproc::text AS fn,
      has_function_privilege(tgfoid, 'EXECUTE') AS execute
    FROM pg_trigger WHERE NOT tgisinternal AND tgrelid IN (
      SELECT oid FROM pg_class WHERE relnamespace = 'public'::regnamespace
    ) ORDER BY tgname`);
  expect(triggers.rows).toEqual([
    { tgname: "order_export_immutable", target: '"OrderExport"', tgenabled: "O", tgtype: 19, fn: "order_export_immutable", execute: false },
    { tgname: "order_sheet_version_immutable", target: '"OrderSheetVersion"', tgenabled: "O", tgtype: 19, fn: "order_sheet_version_immutable", execute: false },
  ]);
});

it.each([
  "CREATE SCHEMA forbidden", "CREATE TABLE public.forbidden (id int)", "CREATE TEMP TABLE forbidden (id int)",
  'ALTER TABLE "OrderExport" DISABLE TRIGGER order_export_immutable', 'DROP TABLE "OrderSheetDraft"',
  'TRUNCATE "LoginRateLimit"', 'SELECT * FROM "_prisma_migrations"', 'DELETE FROM "_prisma_migrations"',
  'UPDATE "PricingTier" SET rank = 1', 'DELETE FROM "User"', 'DELETE FROM "Customer"',
  'DELETE FROM "AccountToken"', 'UPDATE "OrderItem" SET quantity = 1', 'DELETE FROM "Order"',
  'UPDATE "OrderSheetVersion" SET filename = \'changed\'', 'DELETE FROM "OrderSheetVersion"',
  'DELETE FROM "OrderSheetActive"', 'UPDATE "OrderSheetDraft" SET filename = \'changed\'', 'DELETE FROM "OrderExport"',
  "CREATE ROLE forbidden", "CREATE DATABASE forbidden", "SET ROLE bw_operator",
])("denies %s", async (sql) => {
  await expect(db.query(sql)).rejects.toMatchObject({ code: "42501" });
});
