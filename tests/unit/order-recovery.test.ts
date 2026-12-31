// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { ConfirmedSubmission, OrderRecovery, rememberSubmission } from "@/components/orders/OrderRecovery";

vi.mock("@/app/(wholesale)/portal/order-actions", () => ({ checkSubmissionAction: vi.fn() }));

it("updates the mounted recovery indicator when this tab remembers and confirms a submission", () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const container = document.createElement("div");
  const root = createRoot(container);
  const submissionId = crypto.randomUUID();
  const recovery = createElement(OrderRecovery, { key: "recovery" });
  const indicator = () => container.querySelector('[aria-label="Previous order request"]');
  try {
    act(() => root.render([recovery]));
    expect(indicator()).toBeNull();

    act(() => { rememberSubmission(submissionId); });
    expect(container.textContent).toContain("Check for confirmation");

    act(() => root.render([
      recovery,
      createElement(ConfirmedSubmission, { key: "confirmation", submissionId }),
    ]));
    expect(indicator()).toBeNull();
  } finally {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  }
});
