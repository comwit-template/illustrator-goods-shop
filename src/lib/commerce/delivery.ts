import { z } from "zod";

/** together 는 가장 늦은 날 한 번에, split 은 준비되는 날마다 나눠서 받는다. */
export const deliverySchema = z.enum(["together", "split"]);
export type Delivery = z.infer<typeof deliverySchema>;

/** 상자 하나. `shipsOn` 이 null 이면 바로 보내는 상품만 들어 있다. */
export type Parcel<T> = { shipsOn: string | null; items: T[] };

/** 보내는 날이 같은 상품끼리 묶는다. 바로 보내는 상자가 먼저, 그다음은 날짜 순서다. */
function byDay<T extends { shipsOn: string | null }>(items: T[]): Parcel<T>[] {
  const days = [...new Set(items.map((item) => item.shipsOn))].toSorted(
    (a, b) => (a ?? "").localeCompare(b ?? ""),
  );
  return days.map((shipsOn) => ({
    shipsOn,
    items: items.filter((item) => item.shipsOn === shipsOn),
  }));
}
/** 나눠 받을지 물어볼 주문인지. 보내는 날이 모두 같으면 고를 것이 없다. */
export const canSplit = (items: { shipsOn: string | null }[]) =>
  byDay(items).length > 1;

/** 고른 방법대로 나눈 상자. 한 번에 받으면 가장 늦은 날 하나로 모은다. */
export function parcelsOf<T extends { shipsOn: string | null }>(
  items: T[],
  delivery: Delivery,
): Parcel<T>[] {
  const parcels = byDay(items);
  return delivery === "split" || parcels.length < 2
    ? parcels
    : [{ shipsOn: parcels.at(-1)!.shipsOn, items }];
}
/**
 * 배송비. 첫 상자는 무료 배송 기준을 따르고, 나눠 받으면 상자가 늘 때마다 한 번씩 더 낸다.
 * 서버의 주문 금액, 장바구니, 견본 상점이 모두 이 함수로 센다.
 */
export function shippingFeeOf(
  items: { shipsOn: string | null }[],
  delivery: Delivery,
  subtotal: number,
  settings: { shippingFee: number; freeShippingThreshold: number },
): number {
  if (!items.length) return 0;
  const first =
    subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  return first + (parcelsOf(items, delivery).length - 1) * settings.shippingFee;
}
