"use client";
import {
  canSplit,
  formatMoney,
  parcelsOf,
  shortDay,
  weekday,
  type CartView,
  type Delivery,
} from "@/lib/commerce";
import { RadioGroup, RadioGroupItem } from "@/lib/components/ui/radio-group";

const day = (value: string | null) =>
  value ? `${shortDay(value)} (${weekday(value)})` : "바로";

/** 보내는 날이 다른 상품을 함께 담았을 때만 나온다. 한 번에 받을지, 준비되는 대로 나눠 받을지 고른다. */
export function DeliveryChoice({
  cart,
  disabled,
  onChange,
}: {
  cart: Pick<CartView, "items" | "delivery" | "fees">;
  disabled?: boolean;
  onChange(delivery: Delivery): void;
}) {
  if (!canSplit(cart.items)) return null;
  const options: [Delivery, string, string][] = [
    [
      "together",
      "한 번에 받기",
      `모두 모아 ${day(parcelsOf(cart.items, "together")[0].shipsOn)}에 보내요`,
    ],
    [
      "split",
      "나눠 받기",
      parcelsOf(cart.items, "split")
        .map(({ shipsOn, items }) => `${day(shipsOn)} ${items.length}가지`)
        .join(", "),
    ],
  ];
  return (
    <section className="sh-delivery" aria-labelledby="delivery-title">
      <h2 id="delivery-title">어떻게 받을까요?</h2>
      <RadioGroup
        value={cart.delivery}
        disabled={disabled}
        onValueChange={(value) => onChange(value as Delivery)}
        aria-labelledby="delivery-title"
      >
        {options.map(([value, title, text]) => (
          <label key={value} data-on={cart.delivery === value || undefined}>
            <RadioGroupItem value={value} />
            <span>
              <b>{title}</b>
              {text}
            </span>
            <em>
              {cart.fees[value]
                ? `배송비 ${formatMoney(cart.fees[value])}`
                : "배송비 무료"}
            </em>
          </label>
        ))}
      </RadioGroup>
    </section>
  );
}
/** 상자 이름. 예: '바로 보내요', '1.11 (월) 발송 예정' */
export const parcelTitle = (shipsOn: string | null) =>
  shipsOn ? `${day(shipsOn)} 발송 예정` : "바로 보내요";
