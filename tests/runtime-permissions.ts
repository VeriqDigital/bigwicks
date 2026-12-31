import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import type EmbeddedPostgres from "embedded-postgres";
import { Client } from "pg";
import { applyBootstrap, inspectBootstrap, openBootstrapDb } from "../scripts/production/bootstrap-core";
import { createAdditionalAdmin, inspectAdditionalAdmin } from "../scripts/production/add-admin-core";
import { parseTarget } from "../scripts/production/plan";

// Only the freshly started cluster's administrator can provision roles. The
// migration/bootstrap owner and application each use a separate login.
export async function prepareRuntime(
  postgres: EmbeddedPostgres,
  port: number,
  adminPassword: string,
  migrate: (operatorUrl: string) => Promise<void>,
) {
  const database = "big_wicks_auth_test";
  const operatorPassword = randomBytes(24).toString("hex");
  const runtimePassword = randomBytes(24).toString("hex");
  const provisioner = postgres.getPgClient(database, "127.0.0.1");
  await provisioner.connect();
  try {
    await provisioner.query(`
      CREATE ROLE bw_operator LOGIN NOINHERIT PASSWORD '${operatorPassword}';
      CREATE ROLE big_wicks_runtime LOGIN NOINHERIT PASSWORD '${runtimePassword}';
      ALTER DATABASE big_wicks_auth_test OWNER TO bw_operator;
      ALTER SCHEMA public OWNER TO bw_operator;
    `);
  } finally {
    await provisioner.end();
  }

  const operatorUrl = `postgresql://bw_operator:${operatorPassword}@127.0.0.1:${port}/${database}`;
  await migrate(operatorUrl);
  const connection = parseTarget(operatorUrl);
  const operator = openBootstrapDb(connection);
  try {
    const request = { target: connection.target, email: "admin@example.test" };
    const plan = await inspectBootstrap(operator, request);
    if (plan.status !== "ready") {
      throw new Error("Expected a fresh database with seven reviewed migrations.");
    }
    await applyBootstrap(operator, { ...request, applyHash: plan.planHash }, adminPassword);
    const recovery = { target: connection.target, email: "recovery@example.test" };
    await inspectAdditionalAdmin(operator, recovery);
    await createAdditionalAdmin(operator, recovery, adminPassword);
  } finally {
    await operator.$disconnect();
  }
  const grants = new Client({ connectionString: operatorUrl });
  await grants.connect();
  try {
    await grants.query(await readFile("docs/runtime-grants.sql", "utf8"));
  } finally {
    await grants.end();
  }
  return `postgresql://big_wicks_runtime:${runtimePassword}@127.0.0.1:${port}/${database}`;
}
