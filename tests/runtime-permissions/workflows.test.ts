import { afterAll, expect, it, vi } from "vitest";
import { createCustomer, editCustomer, setCustomerStatus } from "@/app/(portal)/admin/customers/actions";
import { sendSetupLink } from "@/app/(portal)/admin/customers/invite-action";
import { consumeAccountToken, tokenDigest } from "@/lib/auth/account-tokens";
import { authorizeCredentials } from "@/lib/auth/credentials";
import { requireAdmin } from "@/lib/auth/authorization";
import { getDb } from "@/lib/db";
import { previewPricingImport, confirmPricingImport } from "@/lib/pricing/service";
import { csvHeaders } from "@/lib/pricing/csv";
import { reviewOrder, submitOrder } from "@/lib/orders/service";
import { getAdminOrder, getCustomerConfirmation } from "@/lib/orders/reads";
import { activateOrderSheet, deactivateOrderSheet, previewOrderSheet, uploadOrderSheet } from "@/lib/order-sheets/service";
import { retryOrderExport } from "@/lib/order-sheets/exports";
import { downloadOrderExport } from "@/lib/order-sheets/downloads";
import { fictionalProduct } from "../fixtures/catalog";
import { compositeKey, fictionalSheet, sheetKey } from "../fixtures/order-sheets";

const mock = vi.hoisted(() => ({ auth: vi.fn(), setup: vi.fn(), order: vi.fn(), generate: vi.fn() }));
vi.mock("@/auth", () => ({ auth: mock.auth }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw Error(`redirect:${url}`); },
  notFound: () => { throw Error("notFound"); },
}));
vi.mock("@/lib/auth/account-email", () => ({ accountEmailConfig: () => ({}), sendAccountEmail: mock.setup }));
vi.mock("@/lib/orders/email", () => ({ sendOrderEmail: mock.order }));
vi.mock("@/lib/catalog/content", () => ({
  readPublishedCatalogContent: async () => [
    fictionalProduct({ _id: "sheet-first", catalogKey: sheetKey, sku: "DEMO-ONE" }),
    fictionalProduct({ _id: "sheet-last", catalogKey: compositeKey, sku: "DEMO-A,B,C" }),
  ],
}));
vi.mock("@/lib/order-sheets/worker", async (original) => {
  const worker = await original<typeof import("@/lib/order-sheets/worker")>();
  mock.generate.mockImplementation(worker.generateOrderSheet);
  return { ...worker, generateOrderSheet: mock.generate };
});

const db = getDb();
afterAll(async () => { await db.$disconnect(); });

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
}

async function activate(tierId: string) {
  const file = new File([new Uint8Array(await fictionalSheet())], "fictional.xlsx");
  const upload = await uploadOrderSheet(file, tierId);
  expect(upload.status).toBe("uploaded");
  const column = upload.inspection!.priceColumns.find(p => p.label === "TIER BLUE")!.column;
  const preview = await previewOrderSheet(upload.draftId, String(column));
  expect(preview.status).toBe("preview");
  const result = await activateOrderSheet(preview.draftId, preview.priceColumn, preview.token, true);
  expect(result.status).toBe("success");
  expect(await db.orderSheetDraft.count()).toBe(0);
  return db.orderSheetActive.findUniqueOrThrow({ where: { tierId } });
}

it("runs the application from login through template orders and admin recovery as the restricted login", async () => {
  expect(await db.$queryRaw`SELECT current_user AS login`).toEqual([{ login: "big_wicks_runtime" }]);
  const admin = await authorizeCredentials({ email: "admin@example.test", password: process.env.SEED_ADMIN_PASSWORD });
  expect(admin).toBeTruthy();
  const recovery = await authorizeCredentials({ email: "recovery@example.test", password: process.env.SEED_ADMIN_PASSWORD });
  mock.auth.mockResolvedValue({ user: recovery });
  expect(await requireAdmin()).toMatchObject({ email: "recovery@example.test", role: "ADMIN" });
  mock.auth.mockResolvedValue({ user: admin });
  const tier = await db.pricingTier.findUniqueOrThrow({ where: { rank: 2 } });
  const email = "buyer@example.test";
  const fields = { email, companyName: "Test buyer", customerNumber: "RUNTIME-1", pricingTierId: tier.id, status: "active" };
  await expect(createCustomer({}, form({ ...fields, role: "ADMIN" }))).rejects.toThrow("redirect:/admin/customers/");
  expect(await db.user.findUniqueOrThrow({ where: { email } })).toMatchObject({ role: "CUSTOMER" });
  const customer = await db.customer.findFirstOrThrow({ where: { user: { email } } });
  const customerId = customer.id;
  expect((await editCustomer({}, form({ ...fields, customerId, companyName: "Updated buyer" }))).success).toBe(true);
  expect((await sendSetupLink({}, form({ customerId }))).success).toBe(true);
  const password = "Fictional customer password";
  const token = tokenDigest(mock.setup.mock.calls[0][1])!;
  expect((await consumeAccountToken(token, "ACCOUNT_SETUP", form({ password, confirmation: password }))).success).toBe(true);
  expect((await setCustomerStatus({}, form({ customerId, status: "disabled" }))).success).toBe(true);
  expect(await authorizeCredentials({ email, password })).toBeNull();
  expect((await setCustomerStatus({}, form({ customerId, status: "active" }))).success).toBe(true);
  const buyer = await authorizeCredentials({ email, password });
  expect(buyer).toBeTruthy();

  const header = [...csvHeaders, "price:1:Tier 1", "price:2:Tier 2"].join(",");
  for (const firstTierPrice of ["4.00", ""]) {
    const csv = [header, `${sheetKey},,,,,${firstTierPrice},19.99`, `${compositeKey},,,,,,0.10`].join("\n");
    const preview = await previewPricingImport(new File([csv], "prices.csv"));
    if (preview.status !== "preview") throw Error("Pricing preview failed");
    expect((await confirmPricingImport(preview.token, true)).status).toBe("success");
  }
  expect(await db.productPrice.count()).toBe(2);
  const original = await activate(tier.id);
  const active = await activate(tier.id);
  expect(active.versionId).not.toBe(original.versionId);
  expect(active.revision).toBe(2);

  async function submit(quantity: number) {
    mock.auth.mockResolvedValue({ user: buyer });
    const review = await reviewOrder([{ catalogKey: sheetKey, quantity }, { catalogKey: compositeKey, quantity: 1 }]);
    if (review.status !== "review") throw Error("Order review failed");
    const result = await submitOrder(review.review.token);
    if (result.status !== "submitted") throw Error("Order submission failed");
    expect(await submitOrder(review.review.token)).toEqual(result);
    expect(await getCustomerConfirmation(result.reference)).toMatchObject({ companyName: "Updated buyer" });
    await expect(retryOrderExport(result.reference)).rejects.toThrow("notFound");
  mock.auth.mockResolvedValue({ user: admin });
    return result.reference;
  }

  const reference = await submit(3);
  expect(await getAdminOrder(reference)).toMatchObject({
    total: "60.07", notificationStatus: "ACCEPTED", notificationHasAttachment: true,
    excelExport: { state: "READY", kind: "TEMPLATE", templateId: active.versionId },
  });
  const bytes = Buffer.from(await (await downloadOrderExport(reference)).arrayBuffer());
  expect(bytes.toString("base64")).toBe(mock.order.mock.calls[0][0].attachment.content);

  mock.generate.mockRejectedValueOnce(Error("Simulated worker failure"));
  const failed = await submit(2);
  expect(await getAdminOrder(failed)).toMatchObject({ excelExport: { state: "FAILED" }, notificationHasAttachment: false });
  const order = await db.order.findUniqueOrThrow({ where: { reference: failed } });
  await expect(db.orderExport.update({ where: { orderId: order.id }, data: { templateId: null } }))
    .rejects.toThrow("Pinned export inputs and ready artifacts are immutable");
  expect((await deactivateOrderSheet(tier.id, active.versionId)).status).toBe("success");
  await retryOrderExport(failed);
  expect(await getAdminOrder(failed)).toMatchObject({ excelExport: { state: "READY", kind: "TEMPLATE", templateId: active.versionId } });
  await expect(db.orderExport.update({ where: { orderId: order.id }, data: { state: "FAILED" } }))
    .rejects.toThrow("Pinned export inputs and ready artifacts are immutable");
  expect(mock.order).toHaveBeenCalledTimes(2);
  expect(await db.order.count()).toBe(2);
});
