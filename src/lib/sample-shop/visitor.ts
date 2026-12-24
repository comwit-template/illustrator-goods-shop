import {
  alertSchema,
  canBuy,
  deliverySchema,
  formatMoney,
  momentLabel,
  saleAt,
  shippingFeeOf,
  type CartView,
  type Delivery,
  type OrderView,
} from "@/lib/commerce";
import type { AlertsAPI } from "@/services/app/api/alerts";
import type { CartAPI } from "@/services/app/api/cart";
import type { CustomerOrdersAPI } from "@/services/app/api/orders";
import type { UserAPI } from "@/services/app/api/user";
import { kstDay } from "@/lib/kst";
import { read, write } from "./browser";
import { sampleData } from "./catalog";

const FEES = { shippingFee: 3000, freeShippingThreshold: 50000 };
const CART = "sample-shop:cart";
const DELIVERY = "sample-shop:delivery";
const ORDERS = "sample-shop:orders";
const ALERTS = "sample-shop:alerts";

/** 로그인 없이 쓰는 견본 손님. 장바구니와 주문 화면이 로그인한 손님과 같은 길로 열린다. */
export const sampleUser: UserAPI = {
  getMe: async () => ({
    id: "sample-shopper",
    name: "견본 손님",
    email: "sample@example.com",
    emailVerified: true,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  }),
};

const quantities = () => read<Record<string, number>>(CART, {});

export const sampleCart: CartAPI = {
  async find(): Promise<CartView> {
    const saved = quantities();
    const asOf = Date.now();
    const items: CartView["items"] = sampleData.products.flatMap((product) => {
      const sale = saleAt(product.rounds, asOf);
      const total = product.skus.reduce(
        (sum, sku) => sum + (saved[sku.id] ?? 0),
        0,
      );
      const allowance = sale.round?.customerLimit ?? 99;
      return product.skus
        .filter((sku) => saved[sku.id] > 0)
        .map((sku) => ({
          skuId: sku.id,
          productId: product.id,
          image:
            product.images.find(
              (image) =>
                image.url ===
                product.detail.swatches.find((swatch) =>
                  sku.options.some((option) => option.value === swatch.value),
                )?.image,
            ) ??
            product.images[0] ??
            null,
          name: product.name,
          optionLabel: sku.optionLabel,
          quantity: saved[sku.id],
          available: sku.available,
          unitPrice: sku.price,
          priceLabel: sku.priceLabel,
          purchasable:
            sku.available >= saved[sku.id] &&
            canBuy(sale) &&
            total <= allowance,
          rounds: product.rounds,
          shipsOn: canBuy(sale) ? (sale.round?.shipsOn ?? null) : null,
          limit: Math.max(
            0,
            Math.min(99, sku.available, allowance - total + saved[sku.id]),
          ),
        }));
    });
    const subtotal = items.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );
    const delivery = deliverySchema
      .catch("together")
      .parse(read<Delivery>(DELIVERY, "together"));
    const fee = (how: Delivery) => shippingFeeOf(items, how, subtotal, FEES);
    const fees = { together: fee("together"), split: fee("split") };
    const total = subtotal + fees[delivery];
    return {
      items,
      asOf,
      subtotal,
      delivery,
      fees,
      shippingFee: fees[delivery],
      total,
      totalLabel: formatMoney(total),
    };
  },
  async setDelivery(delivery) {
    write(DELIVERY, deliverySchema.parse(delivery));
  },
  async setQuantity(skuId, quantity) {
    const product = sampleData.products.find((entry) =>
      entry.skus.some((sku) => sku.id === skuId),
    );
    const sku = product?.skus.find((entry) => entry.id === skuId);
    if (!product || !sku || !Number.isInteger(quantity) || quantity < 0)
      throw new Error("수량을 확인해 주세요.");
    if (quantity > sku.available)
      throw new Error(`한 번에 ${sku.available}개까지 담을 수 있어요.`);
    const { [skuId]: _previous, ...rest } = quantities();
    if (quantity) {
      // 실제 상점의 requireOpen 과 같은 규칙이다.
      const sale = saleAt(product.rounds, Date.now());
      if (!canBuy(sale))
        throw new Error(
          sale.state === "soon" && sale.round
            ? `아직 열지 않았어요. ${momentLabel(sale.round.opensAt, Date.now())}부터 주문을 받아요.`
            : "예약이 마감됐어요.",
        );
      const limit = sale.round?.customerLimit;
      const total = product.skus.reduce(
        (sum, entry) => sum + (rest[entry.id] ?? 0),
        quantity,
      );
      if (limit && total > limit)
        throw new Error(`한 사람이 ${limit}개까지 살 수 있어요.`);
    }
    write(CART, quantity ? { ...rest, [skuId]: quantity } : rest);
  },
};

/** 저장한 주문. 예약의 단계는 저장하지 않고 볼 때마다 상품에서 다시 읽는다. */
type SavedOrder = Omit<OrderView, "asOf" | "items"> & {
  items: Omit<OrderView["items"][number], "round">[];
};
const base = {
  customerEmail: "",
  status: "sample",
  statusLabel: "견본 주문",
  paymentStatus: "sample",
  paymentLabel: "결제 없음",
  fulfillmentStatus: "sample",
  fulfillmentLabel: "배송 없음",
  expiresLabel: "",
  address: {
    name: "",
    phone: "",
    postalCode: "",
    address: "견본 주문은 배송하지 않아요.",
    detail: "",
    memo: "",
  },
  payment: null,
  refunds: [],
  shipments: [],
  history: [],
};
const dayLabel = (day: string) =>
  `${Number(day.slice(5, 7))}월 ${Number(day.slice(8, 10))}일`;

/** 만드는 중인 예약과 바로 보내는 상품을 나눠 받기로 한 주문. 처음 온 사람도 진행표를 볼 수 있게 늘 하나 보여 준다. */
export const EXAMPLE_ORDER = "sample-example";
function exampleOrder(now: number): SavedOrder | null {
  const products = sampleData.products;
  const making = products.find(
    ({ rounds }) => saleAt(rounds, now).state === "closed",
  );
  const ready = products.find(({ rounds }) => !rounds.length);
  if (!making || !ready) return null;
  const items = [ready, making].map((product) => {
    const [sku] = product.skus;
    return {
      id: sku.id,
      skuId: sku.id,
      name: product.name,
      skuCode: sku.code,
      optionLabel: sku.optionLabel,
      unitPrice: sku.price,
      priceLabel: sku.priceLabel,
      quantity: 1,
      refundedQuantity: 0,
      refundableQuantity: 0,
      image: product.images[0] ?? null,
      shipmentId: null,
    };
  });
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice, 0);
  const round = saleAt(making.rounds, now).round!;
  const shippingFee = shippingFeeOf(
    [{ shipsOn: null }, { shipsOn: round.shipsOn }],
    "split",
    subtotal,
    FEES,
  );
  return {
    ...base,
    id: EXAMPLE_ORDER,
    number: "견본-000000",
    total: subtotal + shippingFee,
    totalLabel: formatMoney(subtotal + shippingFee),
    createdLabel: dayLabel(kstDay(new Date(round.opensAt))),
    subtotalLabel: formatMoney(subtotal),
    delivery: "split",
    shippingFee,
    shippingLabel: formatMoney(shippingFee),
    items,
  };
}
const placedOrders = () => read<SavedOrder[]>(ORDERS, []);
const REMOVED = "sample-shop:example-removed";
function savedOrders(): OrderView[] {
  const now = Date.now();
  const example = read(REMOVED, false) ? null : exampleOrder(now);
  const products = sampleData.products;
  return [...placedOrders(), ...(example ? [example] : [])].map((order) => ({
    ...order,
    asOf: now,
    items: order.items.map((item) => ({
      ...item,
      round: saleAt(
        products.find(({ skus }) => skus.some((sku) => sku.id === item.skuId))
          ?.rounds ?? [],
        now,
      ).round,
    })),
  }));
}

/** 결제와 배송이 없는 주문. 최근 10건만 이 브라우저에 남긴다. */
export const sampleOrders: CustomerOrdersAPI & {
  place(): Promise<string>;
} = {
  async findAll(_filter, { page, limit }) {
    const orders = savedOrders();
    return {
      items: orders.slice((page - 1) * limit, page * limit),
      page,
      limit,
      total: orders.length,
      totalPages: Math.ceil(orders.length / limit),
    };
  },
  async find(id) {
    const order = savedOrders().find((entry) => entry.id === id);
    if (!order) throw new Error("주문을 찾을 수 없어요.");
    return order;
  },
  async cancel(id) {
    if (id === EXAMPLE_ORDER) write(REMOVED, true);
    else
      write(
        ORDERS,
        placedOrders().filter((order) => order.id !== id),
      );
  },
  async place() {
    const cart = await sampleCart.find();
    if (!cart.items.length || cart.items.some((line) => !line.purchasable))
      throw new Error("장바구니를 확인해 주세요.");
    const now = new Date();
    const id = `sample-${now.getTime()}`;
    const order: SavedOrder = {
      ...base,
      id,
      number: `견본-${String(now.getTime()).slice(-6)}`,
      total: cart.total,
      totalLabel: cart.totalLabel,
      createdLabel: dayLabel(kstDay(now)),
      subtotalLabel: formatMoney(cart.subtotal),
      delivery: cart.delivery,
      shippingFee: cart.shippingFee,
      shippingLabel: formatMoney(cart.shippingFee),
      items: cart.items.map((line) => ({
        id: line.skuId,
        skuId: line.skuId,
        name: line.name,
        skuCode: line.skuId,
        optionLabel: line.optionLabel,
        unitPrice: line.unitPrice,
        priceLabel: line.priceLabel,
        quantity: line.quantity,
        refundedQuantity: 0,
        refundableQuantity: 0,
        image: line.image,
        shipmentId: null,
      })),
    };
    write(ORDERS, [order, ...placedOrders()].slice(0, 10));
    write(CART, {});
    write(DELIVERY, "together");
    return id;
  },
};

const savedAlerts = () => read<string[]>(ALERTS, []);

/** 다음에 열 때 알려 달라는 신청. 번호는 어디에도 남기지 않고 신청한 상품만 기억한다. */
export const sampleAlerts: AlertsAPI = {
  mine: async () => savedAlerts(),
  async request(input) {
    const result = alertSchema.safeParse(input);
    if (!result.success) throw new Error(result.error.issues[0].message);
    write(ALERTS, [...new Set([...savedAlerts(), input.productId])]);
  },
  async cancel(productId) {
    write(
      ALERTS,
      savedAlerts().filter((id) => id !== productId),
    );
  },
};
