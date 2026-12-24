"use client";
import Link from "next/link";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { Alert } from "@/lib/components/ui/alert";
import {
  canBuy,
  formatMoney,
  parcelsOf,
  saleAt,
  saleLabel,
  type CartView,
} from "@/lib/commerce";
import { commerceText } from "@/lib/ui-text";
import { useHydrated } from "@/lib/use-hydrated";
import {
  DeliveryChoice,
  parcelTitle,
} from "@/services/app/_components/delivery-choice";
import { Stepper } from "@/services/app/_components/stepper";
import { useNow } from "@/services/app/_components/use-now";

export default function Cart() {
  const me = useUser((s) => s.me.data);
  return (
    <AppScreen>
      <main className="shop-section sh-narrow">
        <h1 className="shop-page-title">장바구니</h1>
        {me ? (
          <CartItems userId={me.id} />
        ) : (
          <Button asChild>
            <Link href="/login">로그인하고 장바구니 보기</Link>
          </Button>
        )}
      </main>
    </AppScreen>
  );
}
function CartItems({ userId }: { userId: string }) {
  const state = useCart((s) => ({
    cart: s.cart.load(userId),
    error: s.error,
    busy: s.isSaving,
    actions: s.actions,
  }));
  const hydrated = useHydrated();
  const cart = hydrated ? state.cart.data : null;
  const now = useNow(cart?.asOf ?? 0);
  if (hydrated && state.cart.isError)
    return (
      <Alert tone="destructive">
        장바구니를 불러오지 못했습니다.
        <Button onClick={() => void state.actions.refresh()}>다시 시도</Button>
      </Alert>
    );
  if (!cart)
    return (
      <div role="status" aria-label="장바구니를 불러오는 중">
        <Skeleton className="h-28 w-full" />
      </div>
    );
  if (!cart.items.length)
    return (
      <div className="shop-empty">
        <p>아직 담은 상품이 없어요.</p>
        <Button asChild size="lg">
          <Link href="/products">상품 보기</Link>
        </Button>
      </div>
    );
  // 화면을 열어 둔 사이 마감 시각이 지나면 바로 막는다.
  const ready = cart.items.every(
    (item) => item.purchasable && canBuy(saleAt(item.rounds, now)),
  );
  return (
    <>
      {state.error && <Alert tone="destructive">{state.error}</Alert>}
      {parcelsOf(cart.items, cart.delivery).map(({ shipsOn, items }) => (
        <section key={shipsOn ?? "ready"} className="sh-parcel">
          <h2>{parcelTitle(shipsOn)}</h2>
          <ul className="shop-cart-list">
            {items.map((item) => (
              <CartLine
                key={item.skuId}
                item={item}
                now={now}
                busy={state.busy}
                onQuantity={(quantity) =>
                  void state.actions.setQuantity(item.skuId, quantity)
                }
              />
            ))}
          </ul>
        </section>
      ))}
      <DeliveryChoice
        cart={cart}
        disabled={state.busy}
        onChange={(delivery) => void state.actions.setDelivery(delivery)}
      />
      <div className="sh-totals">
        <div>
          <span>상품</span>
          <span>{formatMoney(cart.subtotal)}</span>
        </div>
        <div>
          <span>배송비</span>
          <span>
            {cart.shippingFee ? formatMoney(cart.shippingFee) : "무료"}
          </span>
        </div>
        <div data-total>
          <span>합계</span>
          <strong>{cart.totalLabel}</strong>
        </div>
        {state.busy || !ready ? (
          <Button size="lg" disabled>
            주문하기
          </Button>
        ) : (
          <Button asChild size="lg">
            <Link href="/checkout">주문하기</Link>
          </Button>
        )}
      </div>
    </>
  );
}
function CartLine({
  item,
  now,
  busy,
  onQuantity,
}: {
  item: CartView["items"][number];
  now: number;
  busy: boolean;
  onQuantity(quantity: number): void;
}) {
  const sale = saleAt(item.rounds, now);
  return (
    <li>
      {item.image && (
        <Link href={`/products/${item.productId}`}>
          <img
            src={item.image.thumb ?? item.image.url}
            width={item.image.width}
            height={item.image.height}
            alt=""
          />
        </Link>
      )}
      <div>
        <h3>
          <Link href={`/products/${item.productId}`}>{item.name}</Link>
        </h3>
        <p>
          {item.optionLabel !== commerceText.defaultOption &&
            `${item.optionLabel} · `}
          {item.priceLabel}
        </p>
        {!canBuy(sale) ? (
          <p className="sh-blocked">
            {saleLabel(sale, now)}. 빼면 주문할 수 있어요.
          </p>
        ) : !item.purchasable ? (
          <p className="sh-blocked">
            {item.limit > 0
              ? `${item.limit}개까지 살 수 있어요.`
              : "지금 살 수 없는 상품이에요. 빼면 주문할 수 있어요."}
          </p>
        ) : (
          sale.round && <p>{saleLabel(sale, now)}</p>
        )}
      </div>
      <Stepper
        label={`${item.name} 수량`}
        value={item.quantity}
        max={item.limit}
        disabled={busy}
        onChange={onQuantity}
      />
      <Button
        variant="ghost"
        aria-label={`${item.name} 빼기`}
        disabled={busy}
        onClick={() => onQuantity(0)}
      >
        빼기
      </Button>
    </li>
  );
}
