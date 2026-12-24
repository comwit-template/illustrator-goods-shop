"use server";
import { createAction } from "@/lib/utils";
import { commerceAction } from "@/server/commerce";
import { alertRepository } from "@/server/repository";
import { getAppServerSession } from "@/server/auth/app";
async function _mine(): Promise<string[]> {
  return commerceAction(async () => {
    const session = await getAppServerSession();
    return session?.user ? alertRepository.findMine(session.user.id) : [];
  });
}
export const mine = createAction(_mine);
