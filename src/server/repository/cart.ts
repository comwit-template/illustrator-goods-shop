import "server-only";
import { atomic, type AddStatement } from "./atomic";
import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import { getDb } from "@/server/db";
import {
  cartItems,
  carts,
  orderItems,
  products,
  skus,
} from "@/server/db/schema";
import {
  ensure,
  shopSettings,
  stamp,
  updated,
  type Executor,
} from "./commerce-support";
import { remainingFor, requireOpen, roundsOf } from "./preorders";
import { saleAt, shippingFeeOf, type Delivery } from "@/lib/commerce";
import { uuid } from "./id";

export async function find(customerId: string) {
  const db = await getDb();
  const [cart] = await db
    .select()
    .from(carts)
    .where(eq(carts.customerId, customerId));
  const items = cart
    ? await db
        .select({ item: cartItems, sku: skus, product: products })
        .from(cartItems)
        .innerJoin(skus, eq(skus.id, cartItems.skuId))
        .innerJoin(products, eq(products.id, skus.productId))
        .where(and(eq(cartItems.cartId, cart.id), isNull(cartItems.deletedAt)))
        .orderBy(asc(cartItems.createdAt))
    : [];
  const settings = shopSettings();
  const subtotal = items.reduce(
    (sum, r) => sum + r.sku.price * r.item.quantity,
    0,
  );
  const rounds = await roundsOf(db, [
    ...new Set(items.map((r) => r.product.id)),
  ]);
  const now = Date.now();
  const open = [...rounds].flatMap(([productId, list]) => {
    const { state, round } = saleAt(list, now);
    return round && state === "open" ? [{ productId, round }] : [];
  });
  const remaining = await remainingFor(
    db,
    open.map(({ round }) => round),
    customerId,
  );
  const lines = items.map((r) => {
    const current = open.find((o) => o.productId === r.product.id)?.round;
    return {
      ...r,
      shipsOn: current?.shipsOn ?? null,
      rounds: rounds.get(r.product.id)!,
      /** 이 손님이 지금 열린 예약에서 더 살 수 있는 수. */
      allowance: (current && remaining.get(current.id)) ?? 99,
    };
  });
  const delivery = cart?.delivery ?? "together";
  const fee = (how: Delivery) => shippingFeeOf(lines, how, subtotal, settings);
  const fees = { together: fee("together"), split: fee("split") };
  return {
    items: lines,
    now,
    subtotal,
    delivery,
    fees,
    shippingFee: fees[delivery],
    total: subtotal + fees[delivery],
  };
}
/** 한 번에 받을지 나눠 받을지 기억한다. 장바구니에서 고르고 주문서까지 이어진다. */
export async function setDelivery(customerId: string, delivery: Delivery) {
  await atomic(async (tx, add) => {
    const [cart] = await tx
      .select()
      .from(carts)
      .where(eq(carts.customerId, customerId));
    ensure(cart, "장바구니가 비어 있어요.");
    add(
      tx
        .update(carts)
        .set({ delivery, ...updated() })
        .where(eq(carts.id, cart.id)),
    );
  });
}
export async function setQuantity(
  customerId: string,
  skuId: string,
  quantity: number,
) {
  ensure(
    Number.isInteger(quantity) && quantity >= 0 && quantity <= 99,
    "수량을 확인해주세요.",
  );
  const db = await getDb();
  await atomic(async (tx, add) => {
    const [existingCart] = await tx
      .select()
      .from(carts)
      .where(eq(carts.customerId, customerId));
    const cart = existingCart ?? {
      id: uuid(),
      customerId,
      delivery: "together" as const,
      ...stamp(),
    };
    if (!existingCart) add(tx.insert(carts).values(cart));
    if (!quantity) {
      add(
        tx
          .update(cartItems)
          .set({ deletedAt: new Date(), ...updated() })
          .where(
            and(eq(cartItems.cartId, cart.id), eq(cartItems.skuId, skuId)),
          ),
      );
      return;
    }
    const [row] = await tx
      .select({ sku: skus, product: products })
      .from(skus)
      .innerJoin(products, eq(products.id, skus.productId))
      .where(
        and(
          eq(skus.id, skuId),
          isNull(skus.deletedAt),
          eq(skus.active, true),
          eq(products.status, "active"),
          isNull(products.deletedAt),
        ),
      );
    ensure(
      row && row.sku.onHand - row.sku.reserved >= quantity,
      "구매 가능한 상품과 재고를 확인해주세요.",
    );
    // 같은 상품의 다른 옵션까지 더해 한도를 본다.
    const others = await tx
      .select({ skuId: cartItems.skuId, quantity: cartItems.quantity })
      .from(cartItems)
      .innerJoin(skus, eq(skus.id, cartItems.skuId))
      .where(
        and(
          eq(cartItems.cartId, cart.id),
          isNull(cartItems.deletedAt),
          eq(skus.productId, row.product.id),
        ),
      );
    await requireOpen(
      tx,
      [
        ...others.filter((line) => line.skuId !== skuId),
        { skuId, quantity },
      ].map((line) => ({
        productId: row.product.id,
        name: row.product.name,
        quantity: line.quantity,
      })),
      customerId,
    );
    const [total] = await tx
      .select({ id: cartItems.id })
      .from(cartItems)
      .where(and(eq(cartItems.cartId, cart.id), eq(cartItems.skuId, skuId)));
    if (total)
      add(
        tx
          .update(cartItems)
          .set({ quantity, deletedAt: null, ...updated() })
          .where(eq(cartItems.id, total.id)),
      );
    else {
      const entries = await tx
        .select({ id: cartItems.id })
        .from(cartItems)
        .where(and(eq(cartItems.cartId, cart.id), isNull(cartItems.deletedAt)))
        .limit(50);
      ensure(
        entries.length < 50,
        "장바구니에는 최대 50개 SKU를 담을 수 있습니다.",
      );
      add(
        tx
          .insert(cartItems)
          .values({ id: uuid(), cartId: cart.id, skuId, quantity, ...stamp() }),
      );
    }
  });
}
/**
 * Takes the lines of a paid order out of the customer's cart. Stage it in the batch that
 * approves the payment, so a failed or abandoned payment leaves the cart as it was.
 * Only the ordered quantity leaves: what the customer added while paying stays.
 */
export async function removeOrdered(
  tx: Executor,
  add: AddStatement,
  order: { id: string; customerId: string },
) {
  const [cart] = await tx
    .select()
    .from(carts)
    .where(eq(carts.customerId, order.customerId));
  if (!cart) return;
  const ordered = await tx
    .select({ skuId: orderItems.skuId, quantity: orderItems.quantity })
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));
  if (!ordered.length) return;
  const lines = await tx
    .select()
    .from(cartItems)
    .where(
      and(
        eq(cartItems.cartId, cart.id),
        isNull(cartItems.deletedAt),
        inArray(
          cartItems.skuId,
          ordered.map((item) => item.skuId),
        ),
      ),
    );
  for (const line of lines) {
    const bought = ordered
      .filter((item) => item.skuId === line.skuId)
      .reduce((sum, item) => sum + item.quantity, 0);
    const left = line.quantity - bought;
    add(
      tx
        .update(cartItems)
        .set(
          left > 0
            ? { quantity: left, ...updated() }
            : { deletedAt: new Date(), ...updated() },
        )
        .where(eq(cartItems.id, line.id)),
    );
  }
}
