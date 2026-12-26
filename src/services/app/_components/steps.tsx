"use client";
import {
  shortDay,
  cancelUntil,
  stepSentence,
  stepsOf,
  weekday,
  type RoundView,
} from "@/lib/commerce";

/**
 * 예약 판매 진행표. 주문 모집, 인쇄, 포장, 발송 네 칸이고 지난 칸은 진하게, 지금 칸은 빗금으로 채운다.
 * 상품 상세, 예약 판매 화면, 주문 상세가 같은 것을 쓴다.
 */
export function Steps({
  round,
  now,
  sentence = true,
  shipped = false,
  showDates = false,
}: {
  round: RoundView;
  now: number;
  /** 위에 한 문장을 둘지. */
  sentence?: boolean;
  /** 이 주문은 이미 보냈다. 날짜와 상관없이 끝까지 채운다. */
  shipped?: boolean;
  showDates?: boolean;
}) {
  const steps = stepsOf(round, now).map((step) =>
    shipped ? { ...step, state: "done" as const } : step,
  );
  return (
    <div className="sh-steps">
      {sentence && (
        <p role="status">{shipped ? "발송 완료" : stepSentence(round, now)}</p>
      )}
      {showDates && (
        <div className="sh-row-dates">
          발송 예정일 {shortDay(round.shipsOn)} · 즉시 취소 기한{" "}
          {shortDay(cancelUntil(round))}
        </div>
      )}
      <ol>
        {steps.map(({ name, label, day, state }) => (
          <li
            key={name}
            data-state={state}
            aria-current={state === "now" ? "step" : undefined}
          >
            <b>{label}</b>
            <time dateTime={day}>
              {shortDay(day)} {weekday(day)}
              {name === "order" ? "까지" : name === "ship" ? "" : "부터"}
            </time>
            {state === "done" && <span className="sr-only">끝남</span>}
          </li>
        ))}
      </ol>
      {round.note && !shipped && <small>{round.note}</small>}
    </div>
  );
}
