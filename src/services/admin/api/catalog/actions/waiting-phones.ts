"use server";
import { createAction } from "@/lib/utils";
import * as input from "@/lib/commerce";
import { commerceAction } from "@/server/commerce";
import { alertRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _waitingPhones(productId: string): Promise<string[]> {
  return commerceAction(async () => {
    await requireAdmin();
    return alertRepository.phonesOf(input.entityId.parse(productId));
  });
}
export const waitingPhones = createAction(_waitingPhones);
