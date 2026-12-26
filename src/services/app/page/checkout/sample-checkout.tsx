"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/services/app/state/cart";
import { useCheckout } from "@/services/app/state/checkout";
import { useUser } from "@/services/app/state/user";
import { useHydrated } from "@/lib/use-hydrated";
import { Button } from "@/lib/components/ui/button";
import { OrderLines } from "./order-lines";

/** 견본 상점의 주문서. 배송지와 결제를 묻지 않고 이 브라우저에만 주문을 남긴다. */
export function SampleCheckout() {
  const router = useRouter();
  const shopper = useUser((s) => s.me.data);
  const { cart, cartActions } = useCart((s) => ({
    cart: shopper ? s.cart.load(shopper.id) : s.cart,
    cartActions: s.actions,
  }));
  const { actions, pending, error } = useCheckout((s) => ({
    actions: s.actions,
    pending: s.isSaving,
    error: s.error,
  }));
  // 장바구니는 이 브라우저에만 있으므로 서버가 그린 첫 화면과 맞춘 다음에 그린다.
  const hydrated = useHydrated();
  if (!hydrated || !cart.data) return null;
  if (!cart.data.items.length)
    return (
      <div className="shop-section sh-order space-y-5">
        <Link href="/cart">장바구니로 돌아가기</Link>
      </div>
    );
  return (
    <section className="shop-section sh-order space-y-5">
      <h1 className="shop-page-title">주문서</h1>
      <OrderLines cart={cart.data} />
      <p className="bg-muted p-4 text-body-sm">
        견본 주문은 이 브라우저에만 저장합니다. 실제 주문을 접수하거나
        결제·배송하지 않습니다.
      </p>
      {error && <p role="alert">{error}</p>}
      <Button
        className="w-full"
        size="lg"
        disabled={pending || cart.data.items.some((line) => !line.purchasable)}
        onClick={async () => {
          const id = await actions.placeSample();
          if (!id) return;
          router.replace("/account/orders/" + id);
          await cartActions.refresh();
        }}
      >
        {cart.data.totalLabel} 견본 주문하기
      </Button>
    </section>
  );
}
