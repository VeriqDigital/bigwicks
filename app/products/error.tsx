"use client";

export default function ProductError({ retry }: { retry: () => void }) {
  return <section className="product-empty"><h1>Product details are temporarily unavailable.</h1><p>Please try again.</p><button type="button" onClick={retry}>Try again</button></section>;
}
