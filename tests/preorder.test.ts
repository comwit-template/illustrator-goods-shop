import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  alertSchema,
  canBuy,
  canSplit,
  cancelUntil,
  compareSale,
  inSaleFilter,
  momentLabel,
  parcelsOf,
  roundsSchema,
  saleAt,
  saleLabel,
  shippingFeeOf,
  stepAt,
  stepSentence,
  stepsOf,
  type RoundView,
} from "@/lib/commerce";
import { addDays, fromKst, kstDay, kstTime } from "@/lib/kst";
import { clockAt, positionAt } from "@/services/app/page/home/clock";
import {
  sampleCart,
  sampleCatalog,
  sampleData,
  sampleOrders,
} from "@/lib/sample-shop";

const at = (day: string, time: string) => fromKst(day, time).getTime();
const round = (
  opens: [string, string],
  closes: [string, string],
  extra: Partial<RoundView> = {},
): RoundView => ({
  id: opens.join(),
  opensAt: fromKst(...opens).toISOString(),
  closesAt: fromKst(...closes).toISOString(),
  printsOn: addDays(closes[0], 3),
  packsOn: addDays(closes[0], 10),
  shipsOn: addDays(closes[0], 13),
  step: null,
  note: "",
  customerLimit: null,
  totalLimit: null,
  soldOut: false,
  ...extra,
});
const january = round(["2027-01-04", "10:00"], ["2027-01-08", "23:59"]);
const february = round(["2027-02-01", "10:00"], ["2027-02-05", "23:59"]);

describe("한국 시간", () => {
  it("브라우저나 서버의 시간대와 상관없이 같은 시점을 가리킨다", () => {
    expect(fromKst("2027-01-04", "10:00").toISOString()).toBe(
      "2027-01-04T01:00:00.000Z",
    );
    // UTC 로는 전날인 새벽도 한국 날짜로 읽는다.
    const dawn = new Date("2027-01-03T15:30:00Z");
    expect([kstDay(dawn), kstTime(dawn)]).toEqual(["2027-01-04", "00:30"]);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("열리고 닫히는 시각", () => {
  it.each([
    ["2027-01-04", "09:59", "soon"],
    ["2027-01-04", "10:00", "open"],
    ["2027-01-08", "23:58", "open"],
    ["2027-01-08", "23:59", "soon"],
    ["2027-02-05", "23:59", "closed"],
  ])("%s %s 에는 %s", (day, time, state) => {
    expect(saleAt([february, january], at(day, time)).state).toBe(state);
  });
  it("마감 1밀리초 전까지만 살 수 있다", () => {
    const closes = Date.parse(january.closesAt);
    expect(canBuy(saleAt([january], closes - 1))).toBe(true);
    expect(canBuy(saleAt([january], closes))).toBe(false);
  });
  it("일정이 없으면 늘 살 수 있고, 수량이 다 차면 열려 있어도 살 수 없다", () => {
    expect(saleAt([], 0)).toEqual({ state: "always", round: null });
    const full = saleAt(
      [{ ...january, soldOut: true }],
      at("2027-01-05", "12:00"),
    );
    expect(full.state).toBe("soldout");
    expect(canBuy(full)).toBe(false);
  });
  it("오늘과 내일은 한국 날짜로 말한다", () => {
    const now = at("2027-01-07", "23:30");
    expect(momentLabel(january.closesAt, now)).toBe("내일 23:59");
    expect(
      saleLabel(
        saleAt([january], at("2027-01-08", "00:10")),
        at("2027-01-08", "00:10"),
      ),
    ).toBe("예약 오늘 23:59 마감");
    expect(saleLabel(saleAt([february], now), now)).toBe(
      "2.01 (월) 10:00 예약 시작",
    );
  });
});

describe("일정 입력", () => {
  const input = ({ id: _id, soldOut: _soldOut, ...rest }: RoundView) => rest;
  it("겹치거나 앞뒤가 바뀐 일정을 받지 않는다", () => {
    expect(
      roundsSchema.safeParse([input(january), input(february)]).success,
    ).toBe(true);
    const overlap = round(["2027-01-08", "12:00"], ["2027-01-10", "12:00"]);
    expect(
      roundsSchema.safeParse([input(overlap), input(january)]).success,
    ).toBe(false);
    expect(
      roundsSchema.safeParse([{ ...input(january), closesAt: january.opensAt }])
        .success,
    ).toBe(false);
    // 인쇄는 마감한 뒤, 포장은 인쇄 뒤, 발송은 포장 뒤여야 한다.
    for (const wrong of [
      { printsOn: "2027-01-07" },
      { packsOn: addDays(january.printsOn, -1) },
      { shipsOn: addDays(january.packsOn, -1) },
    ])
      expect(
        roundsSchema.safeParse([{ ...input(january), ...wrong }]).success,
      ).toBe(false);
    expect(
      roundsSchema.safeParse([{ ...input(january), customerLimit: 0 }]).success,
    ).toBe(false);
  });
  it("알림은 휴대폰 번호와 동의가 있어야 신청할 수 있다", () => {
    const base = {
      productId: "a",
      phone: "010-1234-5678",
      agreed: true as const,
    };
    expect(alertSchema.parse(base).phone).toBe("01012345678");
    expect(
      alertSchema.safeParse({ ...base, phone: "02-123-4567" }).success,
    ).toBe(false);
    expect(alertSchema.safeParse({ ...base, agreed: false }).success).toBe(
      false,
    );
  });
});

describe("제작 단계", () => {
  // 1.4 10:00 열고 1.8 23:59 닫는다. 인쇄 1.11, 포장 1.18, 발송 1.21.
  it.each([
    ["2027-01-04", "09:59", null, ["next", "next", "next", "next"]],
    ["2027-01-04", "10:00", "order", ["now", "next", "next", "next"]],
    ["2027-01-08", "23:58", "order", ["now", "next", "next", "next"]],
    ["2027-01-08", "23:59", "order", ["done", "next", "next", "next"]],
    ["2027-01-10", "23:59", "order", ["done", "next", "next", "next"]],
    ["2027-01-11", "00:00", "print", ["done", "now", "next", "next"]],
    ["2027-01-17", "23:59", "print", ["done", "now", "next", "next"]],
    ["2027-01-18", "00:00", "pack", ["done", "done", "now", "next"]],
    ["2027-01-21", "00:00", "ship", ["done", "done", "done", "now"]],
  ])("%s %s 에는 %s", (day, clock, step, states) => {
    const now = at(day, clock);
    expect(stepAt(january, now)).toBe(step);
    expect(stepsOf(january, now).map(({ state }) => state)).toEqual(states);
  });
  it("작가가 고른 단계는 마감한 뒤에만 날짜를 앞선다", () => {
    const late = { ...january, step: "print" as const };
    // 주문을 받는 동안에는 고른 단계가 있어도 주문 모집이다.
    expect(stepAt(late, at("2027-01-05", "12:00"))).toBe("order");
    // 발송하기로 한 날이 지나도 인쇄가 끝나지 않았으면 인쇄에 머문다.
    expect(stepAt(late, at("2027-01-25", "12:00"))).toBe("print");
    expect(stepSentence(late, at("2027-01-25", "12:00"))).toBe(
      "지금 인쇄하고 있어요",
    );
    // 일찍 끝나면 날짜보다 먼저 넘어간다.
    const early = { ...january, step: "ship" as const };
    expect(stepAt(early, at("2027-01-09", "09:00"))).toBe("ship");
  });
  it("바로 취소할 수 있는 날은 인쇄 전날이고, 마감하는 날보다 빠르지 않다", () => {
    expect(cancelUntil(january)).toBe("2027-01-10");
    expect(cancelUntil({ ...january, printsOn: "2027-01-08" })).toBe(
      "2027-01-08",
    );
  });
});

describe("나눠 받기", () => {
  const settings = { shippingFee: 3000, freeShippingThreshold: 50000 };
  const ready = { id: "note", shipsOn: null };
  const poster = { id: "poster", shipsOn: "2027-01-21" };
  const diary = { id: "diary", shipsOn: "2027-01-18" };
  it("보내는 날이 같으면 고를 것이 없다", () => {
    expect(canSplit([ready, { id: "tape", shipsOn: null }])).toBe(false);
    expect(canSplit([poster])).toBe(false);
    expect(canSplit([ready, poster])).toBe(true);
  });
  it("한 번에 받으면 가장 늦은 날에 모으고, 나눠 받으면 빠른 날부터 나눈다", () => {
    const items = [poster, ready, diary];
    expect(parcelsOf(items, "together")).toEqual([
      { shipsOn: "2027-01-21", items },
    ]);
    expect(parcelsOf(items, "split")).toEqual([
      { shipsOn: null, items: [ready] },
      { shipsOn: "2027-01-18", items: [diary] },
      { shipsOn: "2027-01-21", items: [poster] },
    ]);
  });
  it("상자가 늘 때마다 배송비를 더하고, 무료 배송은 첫 상자에만 쓴다", () => {
    const items = [ready, poster];
    expect(shippingFeeOf(items, "together", 20000, settings)).toBe(3000);
    expect(shippingFeeOf(items, "split", 20000, settings)).toBe(6000);
    expect(shippingFeeOf(items, "together", 50000, settings)).toBe(0);
    expect(shippingFeeOf(items, "split", 50000, settings)).toBe(3000);
    expect(shippingFeeOf([ready], "split", 20000, settings)).toBe(3000);
    expect(shippingFeeOf([], "split", 0, settings)).toBe(0);
  });
});

describe("긴 그림의 시각", () => {
  it("장 사이를 이어 세고 자정을 넘긴다", () => {
    const titles = ["18:40", "22:00", "01:20", "05:20"];
    expect(clockAt(titles, 0)).toBe("18:40");
    expect(clockAt(titles, 0.5)).toBe("20:20");
    expect(clockAt(titles, 1.6)).toBe("00:00");
    expect(clockAt(titles, 2)).toBe("01:20");
    expect(clockAt(titles, 9)).toBe("05:20");
  });
  it("장이 맨 앞에 오면 그 장의 시각이 되고, 끝까지 넘기면 마지막 시각이 된다", () => {
    const stops = [0, 900, 1800, 2200];
    expect(stops.map((left) => positionAt(stops, left))).toEqual([0, 1, 2, 3]);
    expect(positionAt(stops, 450)).toBe(0.5);
    expect(positionAt(stops, 2100)).toBe(2.75);
    // 넓은 화면에서는 뒤의 장들이 같은 자리에 멈춘다.
    expect(positionAt([0, 300, 300, 300], 300)).toBe(3);
    expect(positionAt([], 0)).toBe(0);
  });
  it("시각이 아닌 제목이면 가까운 장의 제목을 보여 준다", () => {
    expect(clockAt(["저녁", "22:00"], 0.2)).toBe("저녁");
    expect(clockAt([], 0)).toBe("");
  });
});

describe("견본 일정", () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["Date"] }));
  afterEach(() => vi.useRealTimers());
  it("어느 날 어느 시각에 열어도 네 단계와 곧 열 것이 모두 있다", () => {
    for (let hour = 0; hour < 24 * 9; hour += 5) {
      vi.setSystemTime(at("2028-02-25", "00:00") + hour * 3_600_000);
      const now = Date.now();
      const states = sampleData.products.map(
        (product) => saleAt(product.rounds, now).state,
      );
      expect(
        states.filter((state) => state === "open").length,
      ).toBeGreaterThanOrEqual(2);
      const steps = sampleData.products.flatMap(({ rounds }) => {
        const { round } = saleAt(rounds, now);
        return round ? [stepAt(round, now)] : [];
      });
      expect(steps).toEqual(
        expect.arrayContaining([null, "order", "print", "pack", "ship"]),
      );
      expect(states).toContain("soon");
      expect(states).toContain("closed");
      for (const { rounds } of sampleData.products)
        expect(
          roundsSchema.safeParse(
            rounds.map(({ id: _id, soldOut: _soldOut, ...rest }) => rest),
          ).success,
        ).toBe(true);
    }
  });
  it("바로 보내는 상품과 예약 상품이 한 상품도 빠짐없이 나뉘고 서버와 같은 순서다", async () => {
    vi.setSystemTime(at("2027-03-03", "12:00"));
    const now = Date.now();
    const page = { page: 1, limit: 100 };
    const find = async (sale: "ready" | "preorder") =>
      (await sampleCatalog.findAll({ search: "", status: "", sale }, page))
        .items;
    const [ready, preorder] = [await find("ready"), await find("preorder")];
    expect(ready.length + preorder.length).toBe(sampleData.products.length);
    expect(ready.every((p) => inSaleFilter(p.rounds, "ready"))).toBe(true);
    expect(
      preorder.toSorted((a, b) => compareSale(a.rounds, b.rounds, now)),
    ).toEqual(preorder);
    const order = ["open", "soon", "closed"];
    const ranks = preorder.map((p) =>
      order.indexOf(saleAt(p.rounds, now).state),
    );
    expect(ranks).toEqual(ranks.toSorted((a, b) => a - b));
  });
  it("견본 주문은 볼 때마다 지금 단계를 다시 읽는다", async () => {
    vi.setSystemTime(at("2027-03-03", "12:00"));
    const { items } = sampleData.home.collections[0]
      ? await sampleOrders.findAll(
          { search: "", status: "" },
          { page: 1, limit: 10 },
        )
      : { items: [] };
    const order = await sampleOrders.find(items.at(-1)!.id);
    expect(order.delivery).toBe("split");
    expect(order.items.map(({ round }) => Boolean(round))).toEqual([
      false,
      true,
    ]);
    expect(stepAt(order.items[1].round!, order.asOf)).toBe("print");
  });
  it("견본 장바구니도 열기 전, 마감 뒤, 한도를 막는다", async () => {
    vi.setSystemTime(at("2027-03-03", "12:00"));
    const now = Date.now();
    const pick = (state: string) =>
      sampleData.products.find((p) => saleAt(p.rounds, now).state === state)!;
    await expect(
      sampleCart.setQuantity(pick("soon").skus[0].id, 1),
    ).rejects.toThrow("아직 열지 않았어요");
    await expect(
      sampleCart.setQuantity(pick("closed").skus[0].id, 1),
    ).rejects.toThrow("마감됐어요");
    const limited = sampleData.products.find(
      (p) =>
        saleAt(p.rounds, now).state === "open" &&
        saleAt(p.rounds, now).round!.customerLimit,
    )!;
    const limit = saleAt(limited.rounds, now).round!.customerLimit!;
    await expect(
      sampleCart.setQuantity(limited.skus[0].id, limit + 1),
    ).rejects.toThrow(`${limit}개까지`);
  });
});
