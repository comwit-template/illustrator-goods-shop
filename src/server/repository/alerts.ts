import "server-only";
import { and, count, eq, inArray, isNull } from "drizzle-orm";
import { config } from "@/server/config";
import { getDb } from "@/server/db";
import { openAlerts, products } from "@/server/db/schema";
import { canBuy, saleAt, type AlertInput } from "@/lib/commerce";
import { kstTime } from "@/lib/kst";
import {
  notificationConfiguration,
  solapi,
  SolapiError,
} from "@/server/notifications";
import { atomic } from "./atomic";
import { ensure, stamp, updated, type Executor } from "./commerce-support";
import { roundsOf } from "./preorders";
import { uuid } from "./id";

/** 다시 열 때 알려 달라고 신청한다. 같은 상품에는 한 사람이 하나만 남기고, 다시 신청하면 번호만 바꾼다. */
export async function request(input: AlertInput, customerId: string) {
  await atomic(async (tx, add) => {
    const [product] = await tx
      .select({ id: products.id })
      .from(products)
      .where(
        and(
          eq(products.id, input.productId),
          eq(products.status, "active"),
          isNull(products.deletedAt),
        ),
      );
    ensure(product, "상품을 찾을 수 없습니다.", "NOT_FOUND");
    const rounds = (await roundsOf(tx, [input.productId])).get(
      input.productId,
    )!;
    ensure(!canBuy(saleAt(rounds, Date.now())), "지금 살 수 있는 상품이에요.");
    const data = {
      phone: input.phone,
      status: "waiting" as const,
      lastError: null,
    };
    add(
      tx
        .insert(openAlerts)
        .values({
          id: uuid(),
          productId: input.productId,
          customerId,
          ...data,
          ...stamp(),
        })
        .onConflictDoUpdate({
          target: [openAlerts.productId, openAlerts.customerId],
          set: { ...data, ...updated() },
        }),
    );
  });
}
export async function cancel(productId: string, customerId: string) {
  const db = await getDb();
  await db
    .update(openAlerts)
    .set({ status: "cancelled", phone: "", ...updated() })
    .where(
      and(
        eq(openAlerts.productId, productId),
        eq(openAlerts.customerId, customerId),
      ),
    );
}
export async function findMine(customerId: string) {
  const db = await getDb();
  const rows = await db
    .select({ productId: openAlerts.productId })
    .from(openAlerts)
    .where(
      and(
        eq(openAlerts.customerId, customerId),
        eq(openAlerts.status, "waiting"),
      ),
    );
  return rows.map((row) => row.productId);
}
/** 상품마다 기다리는 사람 수. 관리자 목록에 쓴다. */
export async function waitingFor(tx: Executor, productIds: string[]) {
  if (!productIds.length) return new Map<string, number>();
  const rows = await tx
    .select({ id: openAlerts.productId, value: count() })
    .from(openAlerts)
    .where(
      and(
        inArray(openAlerts.productId, productIds),
        eq(openAlerts.status, "waiting"),
      ),
    )
    .groupBy(openAlerts.productId);
  return new Map(rows.map((row) => [row.id, row.value]));
}
/** 신청한 번호. 문자를 연결하지 않은 가게가 직접 알릴 때 쓴다. */
export async function phonesOf(productId: string) {
  const db = await getDb();
  const rows = await db
    .select({ phone: openAlerts.phone })
    .from(openAlerts)
    .where(
      and(
        eq(openAlerts.productId, productId),
        eq(openAlerts.status, "waiting"),
      ),
    )
    .orderBy(openAlerts.createdAt);
  return rows.map((row) => row.phone);
}

/**
 * 기다리던 상품이 열렸으면 문자를 한 번 보내고 번호를 지운다. 문자를 연결하지 않았으면 신청을 그대로 둔다.
 * 밤에는 보내지 않는다(한국 시간 8시부터 21시까지). 보냈는지 알 수 없으면 다시 보내지 않는다.
 */
export async function processOpened(now = new Date()) {
  const setup = notificationConfiguration();
  const hour = Number(kstTime(now).slice(0, 2));
  if (!setup.ready || setup.channel !== "sms" || hour < 8 || hour >= 21)
    return { sent: 0, failed: 0 };
  const db = await getDb();
  const waiting = await db
    .select({ alert: openAlerts, name: products.name })
    .from(openAlerts)
    .innerJoin(products, eq(products.id, openAlerts.productId))
    .where(
      and(
        eq(openAlerts.status, "waiting"),
        eq(products.status, "active"),
        isNull(products.deletedAt),
      ),
    )
    .orderBy(openAlerts.createdAt)
    .limit(500);
  const rounds = await roundsOf(db, [
    ...new Set(waiting.map(({ alert }) => alert.productId)),
  ]);
  const opened = waiting
    .filter(
      ({ alert }) =>
        saleAt(rounds.get(alert.productId)!, now.getTime()).state === "open",
    )
    .slice(0, 20);
  let sent = 0;
  let failed = 0;
  for (const { alert, name } of opened) {
    // 먼저 잡아 두어 겹쳐 실행해도 두 번 보내지 않는다.
    const claimed = await atomic(async (tx, add) => {
      const [row] = await tx
        .select()
        .from(openAlerts)
        .where(eq(openAlerts.id, alert.id));
      if (row?.status !== "waiting") return false;
      add(
        tx
          .update(openAlerts)
          .set({ status: "sending", ...updated() })
          .where(eq(openAlerts.id, alert.id)),
      );
      return true;
    });
    if (!claimed) continue;
    const link = config.APP_URL
      ? `\n${config.APP_URL}/products/${alert.productId}`
      : "";
    let error: string | null = null;
    try {
      await solapi.send(
        {
          to: alert.phone,
          from: setup.sender,
          country: "82",
          text: `[${config.SHOP_NAME}] 알림을 신청한 ${name} 예약이 열렸어요.${link}`,
        },
        alert.id,
      );
      sent++;
    } catch (reason) {
      error = reason instanceof SolapiError ? reason.code : "RESPONSE_UNKNOWN";
      failed++;
    }
    await db
      .update(openAlerts)
      .set({
        status: error ? "failed" : "sent",
        phone: "",
        lastError: error,
        ...updated(),
      })
      .where(eq(openAlerts.id, alert.id));
  }
  return { sent, failed };
}
