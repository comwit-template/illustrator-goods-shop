import { z } from "zod";
import { addDays, kstDay, kstTime } from "@/lib/kst";

const koreanDay = (message: string) =>
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, message);

/** 주문을 닫은 뒤의 단계. 주문 모집은 여는 시각과 마감 시각이 정하므로 여기에 없다. */
export const makingSteps = ["print", "pack", "ship"] as const;
export type MakingStep = (typeof makingSteps)[number];

/**
 * 예약 판매 한 차례. 여는 시각과 마감 시각은 UTC ISO 문자열로 주고받고, 화면과 관리자에서는 한국 시간으로 보여 준다.
 * 마감 시각이 되는 순간부터 살 수 없다(`opensAt <= 지금 < closesAt`). 인쇄, 포장, 발송은 한국 날짜다.
 *
 * 예약 판매가 하나도 없는 상품은 늘 팔고 바로 보낸다. 하나라도 있으면 열린 차례에서만 살 수 있다.
 */
export const roundSchema = z
  .object({
    id: z.string().uuid().optional(),
    opensAt: z.string().datetime({ message: "여는 날과 시각을 정해 주세요." }),
    closesAt: z
      .string()
      .datetime({ message: "마감하는 날과 시각을 정해 주세요." }),
    printsOn: koreanDay("인쇄를 시작하는 날을 정해 주세요."),
    packsOn: koreanDay("포장을 시작하는 날을 정해 주세요."),
    shipsOn: koreanDay("보내는 날을 정해 주세요."),
    /** 지금 하고 있는 단계를 직접 고른다. 비우면 날짜를 따라간다. 주문을 받는 동안에는 쓰지 않는다. */
    step: z.enum(makingSteps).nullable().default(null),
    /** 진행표에 붙이는 한 줄. 늦어지는 이유나 바뀐 날짜를 적는다. */
    note: z.string().trim().max(120).default(""),
    /** 한 사람이 이번에 살 수 있는 수량. 비우면 제한이 없다. */
    customerLimit: z.number().int().min(1).max(99).nullable().default(null),
    /** 이번에 받을 전체 수량. 비우면 재고만 본다. */
    totalLimit: z.number().int().min(1).max(1_000_000).nullable().default(null),
  })
  .superRefine((round, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    const closes = new Date(round.closesAt);
    if (closes <= new Date(round.opensAt))
      return issue("closesAt", "마감은 여는 시각보다 뒤여야 해요.");
    if (round.printsOn < kstDay(new Date(closes.getTime() - 1)))
      issue("printsOn", "인쇄는 마감한 뒤에 시작할 수 있어요.");
    if (round.packsOn < round.printsOn)
      issue("packsOn", "포장은 인쇄보다 빠를 수 없어요.");
    if (round.shipsOn < round.packsOn)
      issue("shipsOn", "보내는 날은 포장보다 빠를 수 없어요.");
  });
export const roundsSchema = z
  .array(roundSchema)
  .max(60)
  .superRefine((rounds, ctx) => {
    const sorted = rounds.toSorted((a, b) =>
      a.opensAt.localeCompare(b.opensAt),
    );
    if (
      sorted.some(
        (round, i) =>
          i > 0 && new Date(round.opensAt) < new Date(sorted[i - 1].closesAt),
      )
    )
      ctx.addIssue({
        code: "custom",
        message: "같은 상품의 예약 기간이 서로 겹쳐요.",
      });
  });
export type RoundInput = z.input<typeof roundSchema>;
export type RoundView = z.output<typeof roundSchema> & {
  id: string;
  /** 이번에 받기로 한 수량이 다 찼다. 남은 수는 밝히지 않는다. */
  soldOut: boolean;
};

/** always 늘 파는 상품, soon 열기 전, open 주문받는 중, soldout 수량 마감, closed 마감 */
export type SaleState = "always" | "soon" | "open" | "soldout" | "closed";
export type Sale = { state: SaleState; round: RoundView | null };

const time = (value: string) => new Date(value).getTime();

/** 지금 살 수 있는지. 서버의 주문 검사, 화면, 견본 상점이 모두 이 함수 하나로 정한다. */
export function saleAt(rounds: RoundView[], now: number): Sale {
  if (!rounds.length) return { state: "always", round: null };
  const current = rounds.find(
    (round) => time(round.opensAt) <= now && now < time(round.closesAt),
  );
  if (current)
    return { state: current.soldOut ? "soldout" : "open", round: current };
  const next = rounds
    .filter((round) => time(round.opensAt) > now)
    .toSorted((a, b) => time(a.opensAt) - time(b.opensAt))[0];
  if (next) return { state: "soon", round: next };
  const last = rounds.toSorted(
    (a, b) => time(b.closesAt) - time(a.closesAt),
  )[0];
  return { state: "closed", round: last };
}
export const canBuy = ({ state }: Sale) =>
  state === "always" || state === "open";

/** 예약 판매는 네 단계를 지난다. */
export type StepName = "order" | MakingStep;
export type StepView = {
  name: StepName;
  /** 주문 모집, 인쇄, 포장, 발송 */
  label: string;
  /** 주문 모집은 마감하는 날, 나머지는 시작하는 날(한국 날짜). */
  day: string;
  state: "done" | "now" | "next";
};
export const stepLabels: Record<StepName, string> = {
  order: "주문 모집",
  print: "인쇄",
  pack: "포장",
  ship: "발송",
};
/** 마감하는 날. 0시에 닫으면 그 전날이다. */
export const lastDay = (round: Pick<RoundView, "closesAt">) =>
  kstDay(new Date(time(round.closesAt) - 1));

/**
 * 지금 단계. 열기 전이면 null 이다.
 * 주문을 받는 동안은 늘 `order` 이고, 마감한 뒤에는 작가가 고른 단계가 있으면 그것을, 없으면 날짜를 따른다.
 * 마감하고 인쇄를 시작하기 전까지는 아직 `order` 에 머문다.
 */
export function stepAt(
  round: Pick<
    RoundView,
    "opensAt" | "closesAt" | "printsOn" | "packsOn" | "shipsOn" | "step"
  >,
  now: number,
): StepName | null {
  if (now < time(round.opensAt)) return null;
  if (now < time(round.closesAt)) return "order";
  if (round.step) return round.step;
  const today = kstDay(new Date(now));
  if (today >= round.shipsOn) return "ship";
  if (today >= round.packsOn) return "pack";
  if (today >= round.printsOn) return "print";
  return "order";
}
/** 진행표 한 줄. 상품 화면, 예약 판매 화면, 주문 상세가 같은 것을 그린다. */
export function stepsOf(round: RoundView, now: number): StepView[] {
  const current = stepAt(round, now);
  const order: StepName[] = ["order", ...makingSteps];
  const position = current ? order.indexOf(current) : -1;
  const days: Record<StepName, string> = {
    order: lastDay(round),
    print: round.printsOn,
    pack: round.packsOn,
    ship: round.shipsOn,
  };
  return order.map((name, index) => ({
    name,
    label: stepLabels[name],
    day: days[name],
    // 마감하고 인쇄를 기다리는 동안 주문 모집은 끝난 단계다.
    state:
      index < position ||
      (name === "order" && now >= time(round.closesAt) && index <= position)
        ? "done"
        : index === position
          ? "now"
          : "next",
  }));
}
/** 진행표 위에 적는 한 문장. */
export function stepSentence(round: RoundView, now: number): string {
  const step = stepAt(round, now);
  if (!step) return `${momentLabel(round.opensAt, now)}부터 주문을 받아요`;
  if (step === "order")
    return now < time(round.closesAt)
      ? round.soldOut
        ? "이번 수량이 모두 찼어요"
        : `${momentLabel(round.closesAt, now)}까지 주문을 받아요`
      : "주문을 마치고 인쇄를 준비해요";
  return {
    print: "지금 인쇄하고 있어요",
    pack: "지금 포장하고 있어요",
    ship: "차례로 보내고 있어요",
  }[step];
}
/** 인쇄에 들어가기 전, 연락만 하면 바로 취소되는 마지막 날. */
export const cancelUntil = (round: Pick<RoundView, "printsOn" | "closesAt">) =>
  [addDays(round.printsOn, -1), lastDay(round)].toSorted().at(-1)!;

/** ready 는 바로 보내는 상품, preorder 는 예약 판매 상품. */
export type SaleFilter = "ready" | "preorder";
export const inSaleFilter = (rounds: RoundView[], filter: SaleFilter) =>
  rounds.length > 0 === (filter === "preorder");
/** 서버 목록과 같은 순서: 주문받는 것부터 먼저 닫히는 순, 곧 여는 순, 마감한 것은 최근에 닫은 순. */
export function compareSale(
  a: RoundView[],
  b: RoundView[],
  now: number,
): number {
  const rank = (rounds: RoundView[]) => {
    const { state, round } = saleAt(rounds, now);
    if (!round) return [3, 0];
    if (state === "soon") return [1, time(round.closesAt)];
    if (state === "closed") return [2, -time(round.closesAt)];
    return [0, time(round.closesAt)];
  };
  const [x, y] = [rank(a), rank(b)];
  return x[0] - y[0] || x[1] - y[1];
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
/** '12.27' */
export const shortDay = (day: string) =>
  `${Number(day.slice(5, 7))}.${day.slice(8, 10)}`;
export const weekday = (day: string) =>
  WEEKDAYS[new Date(`${day}T00:00:00Z`).getUTCDay()];
/** '12월 27일 (일)' */
export const longDay = (day: string) =>
  `${Number(day.slice(5, 7))}월 ${Number(day.slice(8, 10))}일 (${weekday(day)})`;
/** 오늘과 내일은 말로, 나머지는 날짜로 적는다. 시각은 한국 시간이다. */
export function momentLabel(value: string, now: number): string {
  const date = new Date(value);
  const day = kstDay(date);
  const today = kstDay(new Date(now));
  const name =
    day === today
      ? "오늘"
      : day === addDays(today, 1)
        ? "내일"
        : `${shortDay(day)} (${weekday(day)})`;
  return `${name} ${kstTime(date)}`;
}
/** 카드와 장바구니에 붙는 한 줄. 늘 파는 상품이면 비어 있다. */
export function saleLabel({ state, round }: Sale, now: number): string {
  if (!round) return "";
  if (state === "open") return `예약 ${momentLabel(round.closesAt, now)} 마감`;
  if (state === "soon") return `${momentLabel(round.opensAt, now)} 예약 시작`;
  if (state === "soldout") return "예약 수량 마감";
  const step = stepAt(round, now);
  return step === "order" ? "예약 마감" : `예약 마감 · ${stepLabels[step!]} 중`;
}
