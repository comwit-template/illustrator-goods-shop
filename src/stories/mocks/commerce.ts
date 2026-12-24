import {
  compareSale,
  formatMoney,
  inSaleFilter,
  saleAt,
  shippingFeeOf,
  type CartView,
  type Delivery,
  type SaleFilter,
} from "@/lib/commerce";
import type { MockData } from "./data";

/** 실제 목록과 같은 기준과 순서로 바로 보내는 상품과 예약 상품을 나눈다. */
export const onSale = (db: MockData, filter: SaleFilter, now = Date.now()) =>
  db.products
    .filter(
      (product) =>
        product.status === "active" && inSaleFilter(product.rounds, filter),
    )
    .toSorted((a, b) => compareSale(a.rounds, b.rounds, now));

export function cartView(db: MockData, quantities = db.cart): CartView {
  const items: CartView["items"] = [];
  for (const product of db.products) {
    for (const sku of product.skus) {
      const quantity = quantities[sku.id] ?? 0;
      if (quantity > 0)
        items.push({
          skuId: sku.id,
          productId: product.id,
          image: product.images[0] ?? null,
          name: product.name,
          optionLabel: sku.optionLabel,
          quantity,
          available: sku.available,
          unitPrice: sku.price,
          priceLabel: sku.priceLabel,
          purchasable:
            product.status === "active" &&
            sku.active &&
            sku.available >= quantity,
          rounds: product.rounds,
          shipsOn: saleAt(product.rounds, Date.now()).round?.shipsOn ?? null,
          limit: Math.min(99, sku.available),
        });
    }
  }
  const subtotal = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );
  const fee = (how: Delivery) =>
    shippingFeeOf(items, how, subtotal, db.settings);
  const fees = { together: fee("together"), split: fee("split") };
  const shippingFee = fees[db.delivery];
  return {
    items,
    asOf: Date.now(),
    subtotal,
    delivery: db.delivery,
    fees,
    shippingFee,
    total: subtotal + shippingFee,
    totalLabel: formatMoney(subtotal + shippingFee),
  };
}
