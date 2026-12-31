"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";

export default function ProductError({ reset }: { reset: () => void }) {
  const router = useRouter();

  function tryAgain() {
    // Resetting alone would render the same failed server response.
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <section className="product-empty">
      <h1>Product details are temporarily unavailable.</h1>
      <p>Please try again.</p>
      <button type="button" onClick={tryAgain}>Try again</button>
    </section>
  );
}
