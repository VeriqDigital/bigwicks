"use client";

import { useRef, useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import type { CustomerCatalogProduct } from "@/lib/catalog/service";
import { browseCatalog, type CatalogSort } from "./browse";
import ProductImage from "./ProductImage";
import { productHref } from "@/lib/catalog/urls";
import { quantityValue, lineTotal, sumAmounts, MAX_ORDER_LINES } from "@/lib/orders/input";
import { reviewOrderAction, submitOrderAction } from "@/app/(wholesale)/portal/order-actions";
import type { OrderReview as Review } from "@/lib/orders/types";
import OrderReview from "@/components/orders/OrderReview";
import { OrderRecovery, rememberSubmission, forgetSubmission } from "@/components/orders/OrderRecovery";

const control = "mt-2 min-h-12 w-full min-w-0 rounded-sm border border-(--border) bg-white px-3 text-base font-normal";

export default function Catalog({ products }: { products: CustomerCatalogProduct[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<CatalogSort>("name-asc");
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [review, setReview] = useState<Review | null>(null);
  const [orderMessage, setOrderMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const submitting = useRef(false);
  const invalidQuantity = Object.values(quantities).some((value) => quantityValue(value) === null);
  const selected = products.flatMap((product) => {
    const quantity = quantityValue(quantities[product.catalogKey] ?? "");
    return quantity ? [{ product, quantity, total: lineTotal(product.price, quantity) }] : [];
  });
  const estimate = sumAmounts(selected.map((item) => item.total));
  function reviewRequest() {
    setOrderMessage("");
    startTransition(async () => {
      try {
        const result = await reviewOrderAction(selected.map(({ product, quantity }) => ({ catalogKey: product.catalogKey, quantity })));
        if (result.status === "review") setReview(result.review);
        else if (result.status === "invalid") setOrderMessage(result.message);
      } catch { setOrderMessage("Unable to review this order. Check your connection or sign in again, then retry."); }
    });
  }
  function submitRequest() {
    if (!review || submitting.current) return;
    submitting.current = true;
    const firstAttempt = rememberSubmission(review.submissionId);
    setOrderMessage("");
    // The action owns navigation. Keep its redirect signal in React's action
    // lifecycle so Next's RedirectBoundary handles it, not our failure UI.
    startTransition(async () => {
      try {
        const result = await submitOrderAction(review.token);
        if (result.status === "review") {
          forgetSubmission(review.submissionId);
          setReview(result.review);
          setOrderMessage(result.message ?? "Review the refreshed values.");
        }
        else if (result.status === "invalid") {
          if (firstAttempt && !result.uncertain) forgetSubmission(review.submissionId);
          setOrderMessage(result.message);
        }
      } catch (error) {
        unstable_rethrow(error);
        setOrderMessage("Submission was interrupted. Retry this submission to recover the same order. If you lose this review, check for confirmation in the catalog or contact Big Wicks before starting another order.");
      } finally {
        submitting.current = false;
      }
    });
  }
  const categories = [...new Map(products.flatMap((product) => product.category ? [[product.category.id, product.category] as const] : [])).values()]
    .sort((a, b) => a.name.localeCompare(b.name, "en-US") || a.id.localeCompare(b.id));
  const visible = browseCatalog(products, search, category, sort);
  const filtered = Boolean(search.trim() || category);
  function clearFilters() { setSearch(""); setCategory(""); }

  if (review) return <OrderReview review={review} message={orderMessage} pending={pending} onBack={() => { setReview(null); setOrderMessage(""); }} onSubmit={submitRequest} />;

  if (products.length === 0) return <><OrderRecovery /><section className="border border-(--border) bg-white p-8" aria-labelledby="catalog-empty">
    <p className="mb-3 text-sm text-(--muted)">0 products</p>
    <h2 id="catalog-empty" className="font-heading text-2xl font-bold">No products are currently available.</h2>
    <p role="status" className="mt-3 text-(--muted)">Check back later to browse the catalog.</p>
  </section></>;

  return <section aria-label="Product catalog" className="pb-44">
    <OrderRecovery />
    {orderMessage && <p role="status" className="mb-5 border-l-4 border-(--red) bg-white p-4">{orderMessage} <a href="/portal" className="underline">Reload catalog</a></p>}
    <div className="grid grid-cols-2 gap-4 border-y border-(--border) py-5 lg:grid-cols-[2fr_1fr_1fr]">
      <div className="col-span-2 min-w-0 text-sm font-semibold lg:col-span-1">
        <label htmlFor="catalog-search">Search products</label>
        <input id="catalog-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, SKU or category" className={control} />
      </div>
      <div className="min-w-0 text-sm font-semibold">
        <label htmlFor="catalog-category">Category</label>
        <select id="catalog-category" value={category} onChange={(event) => setCategory(event.target.value)} className={control}>
          <option value="">All products</option>
          {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
      <div className="min-w-0 text-sm font-semibold">
        <label htmlFor="catalog-sort">Sort by</label>
        <select id="catalog-sort" value={sort} onChange={(event) => setSort(event.target.value as CatalogSort)} className={control}>
          <option value="name-asc">Name A–Z</option><option value="name-desc">Name Z–A</option>
          <option value="price-asc">Case price low–high</option><option value="price-desc">Case price high–low</option>
        </select>
      </div>
    </div>
    <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 py-3">
      <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-(--muted)">{visible.length} of {products.length} products</p>
      {filtered && <button type="button" onClick={clearFilters} className="min-h-11 px-2 text-sm font-semibold underline underline-offset-4">Clear filters</button>}
    </div>
    {visible.length === 0 ? <div className="border border-(--border) bg-white px-6 py-10">
      <h2 className="font-heading text-2xl font-bold">No products match your search.</h2>
      <p className="mt-2 text-(--muted)">Try a different name, SKU or category, or clear your filters.</p>
    </div> : <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {visible.map((product) => <li key={product.catalogKey} className="min-w-0">
        <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-sm border border-(--border) bg-white">
          <ProductImage key={product.image?.url ?? "missing"} image={product.image} />
          <div className="flex flex-1 flex-col p-5">
            <p className="mb-2 wrap-anywhere text-xs font-semibold uppercase tracking-wide text-(--muted)">{product.category?.name ?? "Uncategorized"}</p>
            <h2 className="wrap-anywhere font-heading text-xl leading-tight font-bold">{product.name}</h2>
            {product.slug && <a href={productHref(product.slug)} target="_blank" rel="noopener noreferrer" className="mt-2 py-2 text-sm font-semibold underline underline-offset-4">Product details <span className="sr-only">for {product.name} (opens in a new tab)</span></a>}
            <p className="mt-2 wrap-anywhere text-xs text-(--muted)">Item: {product.sku}</p>
            {product.brand && <p className="mt-1 text-sm wrap-anywhere">Brand: {product.brand}</p>}
            {product.packing && <p className="mt-1 text-sm wrap-anywhere">Packing: {product.packing}</p>}
            {product.description && <p className="mt-3 line-clamp-3 wrap-anywhere text-sm leading-relaxed text-(--muted)">{product.description}</p>}
            <div className="mt-auto pt-5">
              <div className="border-t border-(--border) pt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-(--muted)">Case price</p>
                <p className="mt-1 wrap-anywhere font-heading text-3xl font-bold tabular-nums" data-testid="product-price">{product.price}</p>
              </div>
            </div>
            <label htmlFor={`quantity-${product.catalogKey}`} className="mt-4 text-sm font-semibold">Cases <span className="sr-only">for {product.name}</span></label>
            <input id={`quantity-${product.catalogKey}`} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={4} placeholder="0"
              value={quantities[product.catalogKey] ?? ""} disabled={pending} aria-invalid={quantityValue(quantities[product.catalogKey] ?? "") === null}
              aria-describedby="quantity-help" className={control}
              onChange={(event) => setQuantities((current) => ({ ...current, [product.catalogKey]: event.target.value }))} />
            {(quantityValue(quantities[product.catalogKey] ?? "") ?? 0) > 0 && <p className="mt-2 text-sm font-semibold">Selected: {quantities[product.catalogKey]}</p>}
          </div>
        </article>
      </li>)}
    </ul>}
    <div aria-label="Current order summary" className="fixed inset-x-0 bottom-0 z-30 border-t border-(--border) bg-white px-5 py-3 shadow-sm">
      <div className="mx-auto flex max-w-[1536px] flex-wrap items-center justify-between gap-3">
        <div className="min-w-0"><p className="text-sm font-semibold">{selected.length} selected products · Estimated total: <span className="wrap-anywhere tabular-nums">{estimate}</span></p>
          <p id="quantity-help" className="mt-1 text-xs text-(--muted)">Complete cases only, 0–999. Review before submitting.</p>
          {invalidQuantity && <p role="alert" className="mt-1 text-sm">Correct invalid case counts: enter a whole number from 0 to 999.</p>}
          {selected.length > MAX_ORDER_LINES && <p role="alert" className="mt-1 text-sm">Select at most 250 products.</p>}
        </div>
        <button type="button" onClick={reviewRequest} disabled={pending || invalidQuantity || selected.length === 0 || selected.length > MAX_ORDER_LINES} className="min-h-12 rounded-sm bg-(--red) px-5 py-3 font-semibold text-white hover:bg-(--red-hover) disabled:opacity-50">{pending ? "Preparing review…" : "Review order"}</button>
      </div>
    </div>
  </section>;
}
