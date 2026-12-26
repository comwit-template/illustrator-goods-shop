"use client";
import {
  cancelUntil,
  momentLabel,
  shortDay,
  saleAt,
  type ProductView,
} from "@/lib/commerce";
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
      <dl>
        <div>
          <dt>예약 마감</dt>
          <dd>{momentLabel(round.closesAt, now)}</dd>
        </div>
        <div>
          <dt>발송 예정일</dt>
          <dd>{shortDay(round.shipsOn)}</dd>
        </div>
        <div>
          <dt>즉시 취소 기한</dt>
          <dd>{shortDay(cancelUntil(round))}</dd>
        </div>
      </dl>
      <Steps round={round} now={now} sentence={state !== "open"} />
      {round.customerLimit !== null && state !== "closed" && (
        <small>1인당 최대 {round.customerLimit}개</small>
      )}
    </section>
  );
}
