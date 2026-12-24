"use server";
import { createAction } from "@/lib/utils";
import * as input from "@/lib/commerce";
import { commerceAction } from "@/server/commerce";
import { alertRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _cancel(productId: string): Promise<void> {
  return commerceAction(async () => {
    const actor = await requireCustomer();
    await alertRepository.cancel(input.entityId.parse(productId), actor.id);
  });
}
export const cancel = createAction(_cancel);
