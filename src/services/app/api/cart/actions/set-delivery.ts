"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { deliverySchema } from "@/lib/commerce";
import { commerceAction } from "@/server/commerce";
import { cartRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _setDelivery(delivery: Types.Delivery): Promise<void> {
  return commerceAction(async () => {
    const actor = await requireCustomer();
    await cartRepository.setDelivery(actor.id, deliverySchema.parse(delivery));
  });
}
export const setDelivery = createAction(_setDelivery);
