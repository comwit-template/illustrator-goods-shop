"use client";
import {
  canBuy,
  cancelUntil,
  formatMoney,
  longDay,
  momentLabel,
  parcelsOf,
  saleAt,
  saleLabel,
  type CartView,
} from "@/lib/commerce";
import { commerceText } from "@/lib/ui-text";
import { parcelTitle } from "@/services/app/_components/delivery-choice";
import { useNow } from "@/services/app/_components/use-now";

/** 주문서의 상품, 보내는 날, 바로 취소할 수 있는 날, 배송비. 실제 주문서와 견본 주문서가 함께 쓴다. */
export function OrderLines({
  cart: { items, delivery, shippingFee, asOf },
}: {
  cart: Pick<CartView, "items" | "delivery" | "shippingFee" | "asOf">;
}) {
  const now = useNow(asOf);
  const rounds = items.flatMap((line) => {
    const { state, round } = saleAt(line.rounds, now);
    return state === "open" && round ? [{ name: line.name, round }] : [];
  });
  // 가장 먼저 닫히는 상품의 마감까지 결제를 시작해야 한다. 서버도 같은 시각에 주문을 만료시킨다.
  const deadline = rounds.map(({ round }) => round.closesAt).toSorted()[0];
  const parcels = parcelsOf(items, delivery);
  return (
    <>
      {parcels.map((parcel) => (
        <section key={parcel.shipsOn ?? "ready"} className="sh-order-parcel">
          <h2>{parcelTitle(parcel.shipsOn)}</h2>
          <ul>
            {parcel.items.map((line) => {
              const sale = saleAt(line.rounds, now);
              return (
                <li key={line.skuId}>
                  <span>
                    {line.name}
                    <small>
                      {line.optionLabel !== commerceText.defaultOption &&
                        `${line.optionLabel} · `}
                      {line.quantity}개
                      {!canBuy(sale) && ` · ${saleLabel(sale, now)}`}
                    </small>
                  </span>
                  <b>{formatMoney(line.unitPrice * line.quantity)}</b>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <div className="sh-order-fee">
        배송비{parcels.length > 1 && ` (${parcels.length}번 나눠 받기)`}
        <b>{shippingFee ? formatMoney(shippingFee) : "무료"}</b>
      </div>
      {rounds.length > 0 && (
        <section className="sh-promise" aria-label="예약 상품 안내">
          <h2>예약 상품은 이렇게 보내요</h2>
          <dl>
            {[
              ...new Map(rounds.map((entry) => [entry.name, entry])).values(),
            ].map(({ name, round }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>
                  {longDay(round.shipsOn)}에 보낼 예정이에요.
                  <br />
                  {longDay(cancelUntil(round))}까지는 연락만 주시면 바로
                  취소돼요.
                </dd>
              </div>
            ))}
          </dl>
          <p>
            그 뒤에는 받은 날부터 7일 안에 돌려보낼 수 있어요.
            {deadline &&
              ` 결제는 ${momentLabel(deadline, now)} 전에 마쳐 주세요.`}
          </p>
        </section>
      )}
    </>
  );
}
