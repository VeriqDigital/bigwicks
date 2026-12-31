import { defineConfig } from "vitest/config";
import base from "../vitest.config";

const url = new URL(process.env.DATABASE_URL!);
if (url.hostname !== "127.0.0.1" || url.pathname !== "/big_wicks_auth_test" ||
    url.username !== "big_wicks_runtime" || !process.env.NODE_OPTIONS?.includes("tests/security/isolation.cjs")) {
  throw new Error("Run through node tests/security/run.mjs runtime-permissions.");
}

export default defineConfig({
  resolve: base.resolve,
  test: { include: ["tests/runtime-permissions/*.test.ts"], testTimeout: 30000 },
});
