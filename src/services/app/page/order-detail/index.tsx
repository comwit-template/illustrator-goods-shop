"use client";
import {
  cancelUntil,
  shortDay,
  parcelsOf,
  stepAt,
  type OrderView,
} from "@/lib/commerce";
import { kstDay } from "@/lib/kst";
import { commerceText } from "@/lib/ui-text";
import { useOrders } from "@/services/app/state/orders";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import { parcelTitle } from "@/services/app/_components/delivery-choice";
import { Steps } from "@/services/app/_components/steps";
import { useNow } from "@/services/app/_components/use-now";
export { OrderDetailSkeleton } from "./skeleton";
export default function OrderDetail({ orderId }: { orderId: string }) {
  const state = useOrders((s) => ({
    detail: s.detail.load(orderId),
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const order = state.detail.data;
  const now = useNow(order?.asOf ?? 0);
  if (state.detail.isError)
    return (
      <Alert tone="destructive">
        주문을 불러오지 못했습니다.
        <Button onClick={() => void state.actions.refresh()}>다시 시도</Button>
      </Alert>
    );
  if (!order)
    return (
      <p role="status" className="shop-loading">
        주문을 불러오는 중…
      </p>
    );
  const over = ["cancelled", "expired"].includes(order.status);
  const cancelDays = over
    ? []
    : order.items.flatMap(({ round, shipmentId }) =>
        round && !shipmentId ? [cancelUntil(round)] : [],
      );
  const cancelDay = cancelDays.toSorted()[0];
  return (
    <main className="shop-section sh-narrow">
      <h1 className="shop-page-title">주문 상세</h1>
      <p>
        {order.displayNumber ?? order.number} · {order.createdLabel}
      </p>
      <p className="sh-status">
        {order.statusLabel} · {order.paymentLabel} · {order.fulfillmentLabel}
      </p>
      <Parcels order={order} now={now} />
      <dl className="sh-totals">
        <div>
          <dt>상품 금액</dt>
          <dd>{order.subtotalLabel}</dd>
        </div>
        <div>
          <dt>배송비</dt>
          <dd>{order.shippingLabel}</dd>
        </div>
        <div data-total>
          <dt>{order.status === "sample" ? "견본 주문 합계" : "주문 합계"}</dt>
          <dd>{order.totalLabel}</dd>
        </div>
        {order.status !== "sample" && (
          <div>
            <dt>배송지</dt>
            <dd>
              {order.address.address} {order.address.detail}
            </dd>
          </div>
        )}
      </dl>
      {cancelDay && cancelDay >= kstDay(new Date(now)) && (
        <p className="sh-cancel">
          예약 상품 전체 즉시 취소 기한 {shortDay(cancelDay)}
          {order.status !== "sample" &&
            " · 기한 안에 연락하시면 바로 취소할 수 있습니다."}
        </p>
      )}
      {state.error && <Alert tone="destructive">{state.error}</Alert>}
      {order.paymentStatus === "unpaid" && !over && (
        <Button
          variant="outline"
          disabled={state.busy}
          onClick={() => void state.actions.cancel(order.id)}
        >
          미결제 주문 취소
        </Button>
      )}
    </main>
  );
}

/**
 * 상자마다 상품과 지금 단계를 보여 준다. 보낸 상품은 송장으로, 보내지 않은 상품은 보내는 날로 묶는다.
 * 만드는 날짜가 같은 예약 상품은 진행표를 하나로 합친다.
 */
function Parcels({ order, now }: { order: OrderView; now: number }) {
  const lines = order.items.map((item) => ({
    ...item,
    shipsOn: item.round?.shipsOn ?? null,
  }));
  const groups = [
    ...order.shipments.map((box) => ({
      key: box.id,
      box,
      title: `${box.carrier} ${box.trackingNumber}`,
      items: lines.filter((line) => line.shipmentId === box.id),
    })),
    ...parcelsOf(
      lines.filter((line) => !line.shipmentId),
      order.delivery,
    ).map(({ shipsOn, items }) => ({
      key: shipsOn ?? "ready",
      box: null,
      title: parcelTitle(shipsOn),
      items,
    })),
  ].filter(({ items }) => items.length);
  return groups.map(({ key, box, title, items }) => {
    const rounds = items.flatMap(({ round }) => round ?? []);
    const plans = [
      ...new Map(
        rounds.map((round) => [
          [
            round.closesAt,
            round.printsOn,
            round.packsOn,
            round.shipsOn,
            round.step,
            round.note,
          ].join(),
          round,
        ]),
      ).values(),
    ];
    return (
      <section key={key} className="sh-parcel">
        <h2>
          {title}
          {box && <small>{box.statusLabel}</small>}
        </h2>
        {plans.map((round) => (
          <div key={round.id} className="sh-parcel-steps">
            {plans.length > 1 && (
              <p>{items.find((item) => item.round === round)?.name}</p>
            )}
            <Steps
              round={round}
              now={now}
              shipped={Boolean(box)}
              sentence={stepAt(round, now) !== null}
            />
          </div>
        ))}
        <ul className="shop-cart-list">
          {items.map((item) => (
            <li key={item.id}>
              {item.image && (
                <img
                  src={item.image.thumb ?? item.image.url}
                  width={item.image.width}
                  height={item.image.height}
                  alt=""
                />
              )}
              <div>
                <h3>{item.name}</h3>
                <p>
                  {item.optionLabel !== commerceText.defaultOption &&
                    `${item.optionLabel} · `}
                  {item.quantity}개
                  {item.refundedQuantity > 0 &&
                    ` · 환불 ${item.refundedQuantity}개`}
                </p>
              </div>
              <span>{item.priceLabel}</span>
            </li>
          ))}
        </ul>
      </section>
    );
  });
}
