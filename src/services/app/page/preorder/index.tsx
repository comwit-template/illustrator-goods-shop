"use client";
import Link from "next/link";
import { Suspense } from "react";
import { canBuy, saleAt, stepAt, type ProductView } from "@/lib/commerce";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { AlertButton } from "@/services/app/_components/alert-button";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useNow } from "@/services/app/_components/use-now";
import { useCatalog } from "@/services/app/state/catalog";
import { PreorderRow } from "../home/content";

/** 예약 판매 진행표. 주문받는 것, 만들고 있는 것, 곧 여는 것, 보내기 시작한 것을 나눠 보여 준다. */
export default function Preorder() {
  return (
    <AppScreen>
      <main className="shop-section sh-preorder">
        <h1 className="shop-page-title">예약 판매</h1>
        <p className="sh-lead">
          먼저 주문을 받고 그만큼만 만들어요. 어디까지 왔는지 여기에 적어요.
        </p>
        <Suspense fallback={<div className="shop-loading" role="status" />}>
          <Board />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}

const GROUPS = [
  ["order", "지금 주문받아요"],
  ["make", "만들고 있어요"],
  ["soon", "곧 주문받아요"],
  ["ship", "보내고 있어요"],
] as const;
function groupOf(product: ProductView, now: number) {
  const { state, round } = saleAt(product.rounds, now);
  if (!round || state === "soon") return "soon";
  if (state !== "closed") return "order";
  return stepAt(round, now) === "ship" ? "ship" : "make";
}

function Board() {
  const list = useCatalog((s) =>
    s.list.suspend({
      filter: { search: "", status: "", sale: "preorder" },
      pageable: { page: 1, limit: 50 },
    }),
  );
  const items = list.data.items;
  const now = useNow(items[0]?.asOf ?? 0);
  if (list.isError) return <p role="alert">{list.error}</p>;
  if (!items.length)
    return <EmptyState title="지금은 예약받는 상품이 없어요." />;
  return GROUPS.map(([key, title]) => {
    const products = items.filter((item) => groupOf(item, now) === key);
    if (!products.length) return null;
    return (
      <section key={key} className="sh-group">
        <h2>{title}</h2>
        <ul>
          {products.map((product) => (
            <PreorderRow key={product.id} product={product} now={now}>
              <div className="sh-row-action">
                {canBuy(saleAt(product.rounds, now)) ? (
                  <Button asChild size="lg">
                    <Link href={`/products/${product.id}`}>예약하기</Link>
                  </Button>
                ) : (
                  <AlertButton product={product} />
                )}
              </div>
            </PreorderRow>
          ))}
        </ul>
      </section>
    );
  });
}
