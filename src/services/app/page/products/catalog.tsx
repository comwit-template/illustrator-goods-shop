"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense } from "react";
import { SearchIcon } from "@comwit/ui/icons";
import { Button } from "@/lib/components/ui/button";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { Input } from "@/lib/components/ui/input";
import { storefrontText as text } from "@/lib/ui-text";
import { useCatalog } from "@/services/app/state/catalog";
import { ProductList } from "./product-list";
import { ProductListSkeleton } from "./skeleton";

/** 상품 목록. 카테고리와 검색을 함께 쓰고, `?sale=ready` 면 바로 보내는 상품만 보여 준다. */
export function Catalog({ params }: { params: URLSearchParams }) {
  const router = useRouter();
  const categories = useCatalog((s) => s.categories.suspend());
  const ready = params.get("sale") === "ready";
  const categoryId = params.get("category");
  const selected = categories.data.find((c) => c.id === categoryId);
  const search = params.get("search") ?? "";

  function change(key: "sale" | "category" | "search", value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    return next.size ? "/products?" + next.toString() : "/products";
  }

  if (categories.isError) return <p role="alert">{categories.error}</p>;

  return (
    <>
      <h1 className="shop-page-title">{selected?.name ?? text.allProducts}</h1>
      <div className="sh-filter-row">
        {categories.data.length > 0 && (
          <nav className="shop-filters" aria-label={text.categories}>
            <Link
              href={change("category", "")}
              aria-current={!categoryId ? "page" : undefined}
            >
              {text.allCategories}
            </Link>
            {categories.data.map((c) => (
              <Link
                key={c.id}
                href={change("category", c.id)}
                aria-current={categoryId === c.id ? "page" : undefined}
              >
                {c.name}
              </Link>
            ))}
          </nav>
        )}
        <div className="sh-filter-end">
          <Link
            href={change("sale", ready ? "" : "ready")}
            className="sh-toggle"
            data-on={ready || undefined}
          >
            {text.readyOnly}
          </Link>
          <form
            className="shop-search"
            key={search}
            onSubmit={(event) => {
              event.preventDefault();
              const value = new FormData(event.currentTarget).get("search");
              router.push(change("search", String(value ?? "").trim()));
            }}
          >
            <Input
              name="search"
              defaultValue={search}
              maxLength={120}
              aria-label={text.searchProducts}
              placeholder={text.searchProducts}
            />
            <Button
              type="submit"
              size="icon"
              variant="ghost"
              aria-label={text.search}
            >
              <SearchIcon />
            </Button>
          </form>
        </div>
      </div>
      {categoryId && !selected ? (
        <EmptyState title={text.empty} />
      ) : (
        <Suspense key={"list?" + params} fallback={<ProductListSkeleton />}>
          <ProductList params={params} />
        </Suspense>
      )}
    </>
  );
}
