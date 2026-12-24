"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import * as input from "@/lib/commerce";
import { commerceAction, optionsLabel } from "@/server/commerce";
import { cartRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _find(): Promise<Types.CartView> {
  return commerceAction(async () => {
    const actor = await requireCustomer();
    const result = await cartRepository.find(actor.id);
    // 한도는 옵션을 가리지 않고 상품 하나에 건다.
    const productQuantity = (id: string) =>
      result.items
        .filter((line) => line.product.id === id)
        .reduce((sum, line) => sum + line.item.quantity, 0);
    return {
      subtotal: result.subtotal,
      delivery: result.delivery,
      fees: result.fees,
      shippingFee: result.shippingFee,
      total: result.total,
      totalLabel: input.formatMoney(result.total),
      asOf: result.now,
      items: result.items.map((r) => ({
        skuId: r.sku.id,
        productId: r.product.id,
        image: JSON.parse(r.product.images)[0] ?? null,
        name: r.product.name,
        optionLabel: optionsLabel(r.sku.options),
        quantity: r.item.quantity,
        available: r.sku.onHand - r.sku.reserved,
        unitPrice: r.sku.price,
        priceLabel: input.formatMoney(r.sku.price),
        purchasable:
          !r.sku.deletedAt &&
          r.sku.active &&
          !r.product.deletedAt &&
          r.product.status === "active" &&
          r.sku.onHand - r.sku.reserved >= r.item.quantity &&
          input.canBuy(input.saleAt(r.rounds, result.now)) &&
          productQuantity(r.product.id) <= r.allowance,
        rounds: r.rounds,
        shipsOn: r.shipsOn,
        limit: Math.max(
          0,
          Math.min(
            99,
            r.sku.onHand - r.sku.reserved,
            r.allowance - productQuantity(r.product.id) + r.item.quantity,
          ),
        ),
      })),
    };
  });
}
export const find = createAction(_find);
