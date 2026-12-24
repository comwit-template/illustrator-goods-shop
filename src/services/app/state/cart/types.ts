import type { Query } from "@comwit/state";
import type { CartView, Delivery } from "@/lib/commerce";
export type * from "@/lib/commerce";
export type CartState = {
  cart: Query<CartView | null, string>;
  isSaving: boolean;
  error: string | null;
};
export type CartActions = {
  add(skuId: string, quantity: number): Promise<boolean>;
  setQuantity(skuId: string, quantity: number): Promise<void>;
  /** 한 번에 받을지 나눠 받을지 고른다. */
  setDelivery(delivery: Delivery): Promise<void>;
  refresh(): Promise<void>;
};
