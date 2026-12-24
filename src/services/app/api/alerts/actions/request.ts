"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import * as input from "@/lib/commerce";
import { commerceAction } from "@/server/commerce";
import { alertRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _request(request: Types.AlertInput): Promise<void> {
  return commerceAction(async () => {
    const actor = await requireCustomer();
    const parsed = input.alertSchema.parse(request);
    input.entityId.parse(parsed.productId);
    await alertRepository.request(parsed, actor.id);
  });
}
export const request = createAction(_request);
