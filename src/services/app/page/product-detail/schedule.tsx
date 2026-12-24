"use client";
import { cancelUntil, longDay, saleAt, type ProductView } from "@/lib/commerce";
import { Steps } from "@/services/app/_components/steps";

/** 예약 판매 진행표와 보내는 날, 바로 취소할 수 있는 날. 늘 파는 상품이면 나오지 않는다. */
export function Schedule({
  product,
  now,
}: {
  product: ProductView;
  now: number;
}) {
  const { state, round } = saleAt(product.rounds, now);
  if (!round) return null;
  return (
    <section
      className="sh-schedule"
      data-state={state}
      aria-label="예약 판매 진행표"
    >
      <Steps round={round} now={now} />
      <dl>
        <div>
          <dt>보내는 날</dt>
          <dd>{longDay(round.shipsOn)} 예정</dd>
        </div>
        {state !== "closed" && (
          <div>
            <dt>바로 취소</dt>
            <dd>{longDay(cancelUntil(round))}까지</dd>
          </div>
        )}
      </dl>
      {round.customerLimit !== null && state !== "closed" && (
        <small>한 사람이 {round.customerLimit}개까지 살 수 있어요.</small>
      )}
    </section>
  );
}
