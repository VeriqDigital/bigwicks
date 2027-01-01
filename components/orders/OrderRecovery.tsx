"use client";

import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { checkSubmissionAction } from "@/app/(wholesale)/portal/order-actions";

// Keep only a lookup hint in this tab. The sealed review stays in memory.
const key = "big-wicks:pending-submission";
const changeEvent = "big-wicks:pending-submission-changed";

function pendingSubmission() {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("pageshow", onChange);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("pageshow", onChange);
    window.removeEventListener(changeEvent, onChange);
  };
}

export function rememberSubmission(id: string) {
  try {
    if (sessionStorage.getItem(key) === id) return false;
    sessionStorage.setItem(key, id);
    window.dispatchEvent(new Event(changeEvent));
    return true;
  } catch { /* The original review can still be retried without storage. */ }
  return false;
}

export function forgetSubmission(id: string) {
  try {
    if (sessionStorage.getItem(key) !== id) return;
    sessionStorage.removeItem(key);
    window.dispatchEvent(new Event(changeEvent));
  } catch { /* Storage may be disabled. */ }
}

export function ConfirmedSubmission({ submissionId }: { submissionId: string }) {
  useEffect(() => forgetSubmission(submissionId), [submissionId]);
  return null;
}

export function OrderRecovery() {
  const id = useSyncExternalStore(subscribe, pendingSubmission, () => null);
  const [unknown, setUnknown] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!id) return null;

  function check() {
    startTransition(async () => {
      try {
        await checkSubmissionAction(id);
      } catch (error) {
        unstable_rethrow(error);
      }
      setUnknown(true);
    });
  }

  return (
    <section aria-label="Previous order request" className="mb-5 border-l-4 border-(--red) bg-white p-4">
      <p role="status">
        {unknown
          ? "We couldn’t confirm your previous order. It may still be processing. Check again or contact Big Wicks before placing another order."
          : "You started submitting an order in this tab. Check for confirmation before placing another order."}
      </p>
      <button type="button" disabled={pending} onClick={check} className="min-h-12 font-semibold underline disabled:opacity-50">
        {pending ? "Checking…" : "Check for confirmation"}
      </button>
    </section>
  );
}
