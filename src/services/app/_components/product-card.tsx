"use client";

import Link from "next/link";
import { saleAt, saleLabel, type ProductView } from "@/lib/commerce";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { useNow } from "./use-now";

/** 상품 카드(목록·홈 공용). 예약 판매 상품만 아래에 한 줄이 더 붙는다. */
export function ProductCard({ product }: { product: ProductView }) {
  const image = product.images[0];
  const now = useNow(product.asOf);
  const sale = saleAt(product.rounds, now);
  const label = saleLabel(sale, now);
  const soldOut =
    !product.rounds.length && product.skus.every((sku) => sku.available < 1);
  return (
    <Link
      href={`/products/${product.id}`}
      className="sh-card"
      data-state={sale.state}
    >
      <span className="sh-card-photo">
        {image ? (
          <img
            src={image.thumb ?? image.url}
            width={image.width}
            height={image.height}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : null}
      </span>
      <span className="sh-card-name">{product.name}</span>
      <span className="sh-card-price">
        {product.priceLabel}
        {soldOut && " · 품절"}
      </span>
      {label && <span className="sh-card-when">{label}</span>}
    </Link>
  );
}

/** ProductCard 와 같은 자리·크기의 뼈대. 목록·홈 Suspense fallback 이 쓴다. */
export function ProductCardBones() {
  return (
    <div aria-hidden>
      <Skeleton className="aspect-square w-full" />
      <Skeleton className="mt-4 h-5 w-3/4" />
      <Skeleton className="mt-2 h-5 w-20" />
    </div>
  );
}
