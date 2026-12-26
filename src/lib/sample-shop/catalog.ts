import {
  compareSale,
  formatMoney,
  formatOptions,
  formatPriceRange,
  inSaleFilter,
  type CategoryView,
  type ProductView,
  type RoundView,
  type SaleFilter,
  type SkuOption,
} from "@/lib/commerce";
import type { ImageAsset } from "@/lib/image";
import { addDays, fromKst, kstDay } from "@/lib/kst";
import { shopInfo } from "@/lib/shop-info";
import { productLink, type StorefrontView } from "@/lib/storefront";
import type { CatalogAPI } from "@/services/app/api/catalog";
import type { StorefrontAPI } from "@/services/app/api/storefront";
import {
  artworks,
  banners,
  categories as groups,
  creator,
  detailNotice,
  items,
  pictureSizes,
  sections,
  type SampleItem,
} from "./items";

const STOCK = 20;
const OPENS = "10:00";
const CLOSES = "23:59";
const address = (file: string) => `/sample/${file}`;
function picture(file: string): ImageAsset {
  const [width, height] = pictureSizes[file] ?? [880, 880];
  return { url: address(file), width, height };
}

const categories: CategoryView[] = groups.map(({ id, name, image }) => ({
  id,
  slug: id,
  name,
  image: picture(image),
}));

/** 옵션마다 값을 모두 곱한다. 옵션이 없으면 빈 조합 하나다. */
const combine = (options: SampleItem["options"] = []) =>
  options.reduce<SkuOption[][]>(
    (rows, { name, values }) =>
      rows.flatMap((row) => values.map((value) => [...row, { name, value }])),
    [[]],
  );

/** 견본 일정을 `now` 가 속한 한국 날짜에 맞춰 실제 날짜로 바꾼다. */
function roundsAt(item: SampleItem, now: number): RoundView[] {
  const today = kstDay(new Date(now));
  return (item.rounds ?? [])
    .map((round, index) => {
      const [opens, closes, prints, packs, ships] =
        "at" in round
          ? round.at
          : ([
              `${addDays(today, round.days[0])} ${OPENS}`,
              `${addDays(today, round.days[1])} ${CLOSES}`,
              addDays(today, round.days[2]),
              addDays(today, round.days[3]),
              addDays(today, round.days[4]),
            ] as const);
      const instant = (value: string) => {
        const [day, clock] = value.split(" ");
        return fromKst(day, clock).toISOString();
      };
      return {
        id: `${item.id}-round-${index + 1}`,
        opensAt: instant(opens),
        closesAt: instant(closes),
        printsOn: prints,
        packsOn: packs,
        shipsOn: ships,
        step: round.step ?? null,
        note: round.note ?? "",
        customerLimit: round.limit ?? null,
        totalLimit: round.total ?? null,
        soldOut: false,
      };
    })
    .toSorted((a, b) => a.opensAt.localeCompare(b.opensAt));
}

function productsAt(now: number): ProductView[] {
  return items.map((item) => {
    const skus = combine(item.options).map((options, index) => {
      const key = options.map((option) => option.value).join("/");
      const available = item.soldOut?.includes(key) ? 0 : STOCK;
      const price =
        item.price +
        options.reduce(
          (sum, option) => sum + (item.extra?.[option.value] ?? 0),
          0,
        );
      return {
        id: `${item.id}-${index + 1}`,
        code: `${item.id}-${index + 1}`,
        options,
        optionLabel: formatOptions(options),
        price,
        priceLabel: formatMoney(price),
        onHand: available,
        reserved: 0,
        available,
        active: true,
      };
    });
    return {
      id: item.id,
      slug: item.id,
      name: item.name,
      description: item.description,
      categoryId: item.category,
      status: "active",
      statusLabel: "판매 중",
      images: item.images.map(picture),
      detail: {
        memo: {
          title: item.memo?.title ?? "",
          text: item.memo?.text ?? "",
          ...(item.memo?.image ? { image: picture(item.memo.image) } : {}),
        },
        scenes: (item.scenes ?? []).map((scene) => ({
          ...scene,
          image: picture(scene.image),
        })),
        swatches: (item.swatches ?? []).map(({ image, ...swatch }) => ({
          ...swatch,
          ...(image ? { image: address(image) } : {}),
        })),
        facts: (item.facts ?? []).map(([name, value]) => ({ name, value })),
        table: item.table ?? { title: "", columns: [], rows: [] },
        notice: detailNotice,
      },
      skus,
      rounds: roundsAt(item, now),
      asOf: now,
      priceLabel: formatPriceRange(skus.map((sku) => sku.price)),
      createdLabel: "",
    };
  });
}

const onSale = (products: ProductView[], sale: SaleFilter, now: number) =>
  products
    .filter((product) => inSaleFilter(product.rounds, sale))
    .toSorted((a, b) => compareSale(a.rounds, b.rounds, now));

function homeAt(now: number): StorefrontView {
  const products = productsAt(now);
  return {
    name: shopInfo.name,
    categories,
    banners: banners.map((banner) => ({
      image: picture(banner.image),
      phoneImage: picture(banner.phone),
      alt: banner.alt,
      title: banner.title,
      text: banner.text,
      spots: banner.spots.flatMap(([id, x, y, phoneX, phoneY]) =>
        products
          .filter((product) => product.id === id)
          .map((product) => ({
            product: productLink(product),
            x,
            y,
            ...(phoneX === undefined ? {} : { phoneX, phoneY }),
          })),
      ),
      href: banner.category
        ? `/products?category=${banner.category}`
        : banner.product
          ? `/products/${banner.product}`
          : "/products",
      enabled: true,
    })),
    collections: sections.map(({ title, image, items }) => ({
      title,
      ...(image ? { image: picture(image) } : {}),
      products: items.flatMap(
        (id) => products.find((product) => product.id === id) ?? [],
      ),
    })),
    creator: {
      name: creator.name,
      headline: creator.headline,
      text: creator.text,
      links: creator.links,
      ...(creator.image ? { image: picture(creator.image) } : {}),
      ...(creator.phone ? { phoneImage: picture(creator.phone) } : {}),
      ...(creator.second ? { second: picture(creator.second) } : {}),
    },
    artworks: artworks.map(({ image, items, ...artwork }) => ({
      ...artwork,
      image: picture(image),
      products: items.flatMap((id) =>
        products.filter((product) => product.id === id).map(productLink),
      ),
    })),
    latest: onSale(products, "ready", now).slice(0, 12),
    preorders: onSale(products, "preorder", now).slice(0, 12),
    asOf: now,
  };
}

/**
 * 화면, 테스트, 스토리, `pnpm seed:catalog` 가 함께 쓰는 견본 내용.
 * 예약 일정이 오늘을 기준으로 움직이므로 읽을 때마다 새로 만든다. 모듈에 담아 두면 서버가 켜진 날에 멈춘다.
 */
export const sampleData = {
  categories,
  get products() {
    return productsAt(Date.now());
  },
  get home() {
    return homeAt(Date.now());
  },
};

export const sampleStorefront: StorefrontAPI = {
  find: async () => structuredClone(sampleData.home),
};

const compact = (text: string) =>
  text.normalize("NFC").replaceAll(/\s/g, "").toLowerCase();

export const sampleCatalog: CatalogAPI = {
  find: async (id) =>
    sampleData.products.find((product) => product.id === id) ?? null,
  categories: async () => structuredClone(categories),
  async findAll(filter, { page, limit }) {
    const search = compact(filter.search);
    const now = Date.now();
    const all = productsAt(now);
    const found = (filter.sale ? onSale(all, filter.sale, now) : all).filter(
      (product) =>
        (!filter.categoryId || product.categoryId === filter.categoryId) &&
        compact(product.name).includes(search),
    );
    return {
      items: found.slice((page - 1) * limit, page * limit),
      page,
      limit,
      total: found.length,
      totalPages: Math.ceil(found.length / limit),
    };
  },
};
