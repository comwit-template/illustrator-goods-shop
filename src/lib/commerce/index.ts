import { z } from "zod";
import { imageSchema } from "./image";
import { roundsSchema } from "./preorder";
import { deliverySchema } from "./delivery";
import { emptyProductDetail, productDetailSchema } from "./product-detail";

export const entityId = z.string().uuid();
export const requestKey = z
  .string()
  .min(8)
  .max(100)
  .regex(/^[a-zA-Z0-9_-]+$/);
export const money = z.number().int().min(0).max(1_000_000_000);
export const pageSchema = z.object({
  page: z.number().int().min(1).max(100_000).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});
export const optionSchema = z.object({
  name: z.string().trim().min(1).max(30),
  value: z.string().trim().min(1).max(60),
});
export const productSchema = z
  .object({
    id: entityId.optional(),
    name: z.string().trim().min(1).max(120),
    slug: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    categoryId: entityId.nullable().default(null),
    description: z.string().max(10000).default(""),
    status: z.enum(["draft", "active", "archived"]),
    images: z.array(imageSchema).max(10).default([]),
    detail: productDetailSchema.default(emptyProductDetail),
    /** 예약 판매 일정. 보내지 않으면 저장된 일정을 그대로 두고, 빈 배열이면 늘 파는 상품이 된다. */
    rounds: roundsSchema.optional(),
    skus: z
      .array(
        z.object({
          id: entityId.optional(),
          code: z
            .string()
            .trim()
            .min(1)
            .max(60)
            .regex(/^[A-Za-z0-9_-]+$/),
          options: z.array(optionSchema).max(5),
          price: money.min(1),
          active: z.boolean().default(true),
        }),
      )
      .min(1)
      .max(100),
  })
  .superRefine((value, ctx) => {
    const codes = new Set<string>();
    const options = new Set<string>();
    const ids = new Set<string>();
    for (const sku of value.skus) {
      const key = optionKey(sku.options);
      if (
        codes.has(sku.code) ||
        options.has(key) ||
        (sku.id && ids.has(sku.id))
      )
        ctx.addIssue({
          code: "custom",
          path: ["skus"],
          message: "SKU 코드와 옵션 조합이 중복됩니다.",
        });
      if (new Set(sku.options.map((o) => o.name)).size !== sku.options.length)
        ctx.addIssue({
          code: "custom",
          path: ["skus"],
          message: "옵션 이름이 중복됩니다.",
        });
      codes.add(sku.code);
      options.add(key);
      if (sku.id) ids.add(sku.id);
    }
  });
export const categorySchema = z.object({
  id: entityId.optional(),
  name: z.string().trim().min(1).max(60),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(80),
  /** 보내지 않으면 저장된 사진을 그대로 두고, null 이면 지운다. */
  image: imageSchema.nullish(),
});
export const stockSchema = z.object({
  skuId: entityId,
  quantity: z
    .number()
    .int()
    .min(-1_000_000)
    .max(1_000_000)
    .refine((n) => n !== 0),
  reason: z.string().trim().min(2).max(200),
  requestKey,
});
export const addressSchema = z.object({
  name: z.string().trim().min(1).max(60),
  phone: z.string().regex(/^[0-9+ -]{8,20}$/),
  postalCode: z.string().regex(/^\d{5}$/),
  address: z.string().trim().min(2).max(200),
  detail: z.string().trim().max(200),
  memo: z.string().trim().max(200).default(""),
});
export const checkoutSchema = z
  .object({
    expectedTotal: money.optional(),
    items: z
      .array(
        z.object({
          skuId: entityId,
          quantity: z.number().int().min(1).max(99),
        }),
      )
      .min(1)
      .max(50),
    address: addressSchema,
    /** 보내는 날이 다른 상품을 한 번에 받을지 나눠 받을지. */
    delivery: deliverySchema.default("together"),
    requestKey,
  })
  .superRefine((value, ctx) => {
    if (new Set(value.items.map((i) => i.skuId)).size !== value.items.length)
      ctx.addIssue({
        code: "custom",
        path: ["items"],
        message: "중복 SKU는 수량을 합쳐서 주문해주세요.",
      });
  });
export const confirmSchema = z.object({
  orderId: z
    .string()
    .min(6)
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/),
  paymentKey: z.string().min(1).max(200),
  amount: money.min(1),
});
export const refundSchema = z
  .object({
    orderId: entityId,
    requestKey,
    items: z
      .array(
        z.object({
          orderItemId: entityId,
          quantity: z.number().int().min(1).max(99),
        }),
      )
      .max(50),
    refundShipping: z.boolean().default(false),
    restock: z.boolean().default(false),
    reason: z.string().trim().min(2).max(120),
  })
  .superRefine((value, ctx) => {
    if (!value.items.length && !value.refundShipping)
      ctx.addIssue({
        code: "custom",
        message: "환불할 상품 또는 배송비를 선택해주세요.",
      });
    if (
      new Set(value.items.map((i) => i.orderItemId)).size !== value.items.length
    )
      ctx.addIssue({ code: "custom", message: "환불 항목이 중복됩니다." });
  });
export const shipmentSchema = z.object({
  orderId: entityId,
  /** 이번 상자에 넣는 주문 상품. 비우면 아직 보내지 않은 것을 모두 보낸다. */
  itemIds: z.array(entityId).min(1).max(50).optional(),
  carrier: z.string().trim().min(1).max(50),
  trackingNumber: z
    .string()
    .trim()
    .min(4)
    .max(80)
    .regex(/^[a-zA-Z0-9-]+$/),
});
export const listFilterSchema = z.object({
  categoryId: entityId.optional(),
  search: z.string().trim().max(120).default(""),
  status: z.string().max(40).default(""),
  /** 바로 보내는 상품(ready)과 예약 판매 상품(preorder). 비우면 모두. */
  sale: z.enum(["ready", "preorder"]).optional(),
});
export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type StockInput = z.infer<typeof stockSchema>;
export type CheckoutInput = z.input<typeof checkoutSchema>;
export type ConfirmInput = z.infer<typeof confirmSchema>;
export type RefundInput = z.infer<typeof refundSchema>;
export type ShipmentInput = z.infer<typeof shipmentSchema>;
export type Address = z.infer<typeof addressSchema>;
export type ListFilter = z.infer<typeof listFilterSchema>;
export type SkuOption = z.infer<typeof optionSchema>;
export type PaymentMode = "test" | "live";

/** Canonical option identity, independent of UI ordering. */
export function optionKey(options: SkuOption[]): string {
  return JSON.stringify(
    [...options]
      .sort((a, b) => a.name.localeCompare(b.name, "en"))
      .map((o) => [o.name, o.value]),
  );
}
export {
  formatMoney,
  formatPriceRange,
  formatOptions,
  formatOrderNumber,
} from "./format";
export const emptyPage = <T>() => ({
  items: [] as T[],
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 0,
});
export { imageSchema } from "./image";
export {
  emptyProductDetail,
  productDetailSchema,
  type ProductDetail,
} from "./product-detail";
export * from "./preorder";
export * from "./delivery";
export { alertSchema, type AlertInput } from "./alert";
export type * from "./types";
