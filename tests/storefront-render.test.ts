import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import type { ProductView } from "@/lib/commerce";
import type { StorefrontView } from "@/lib/storefront";
import { sampleData } from "@/lib/sample-shop";

const state = vi.hoisted(() => ({ home: null as unknown }));
vi.mock("@/services/app/state/catalog", () => ({
  useCatalog: (select: (state: unknown) => unknown) =>
    select({ home: { suspend: () => ({ data: state.home }) } }),
}));
import { HomeContent } from "@/services/app/page/home/content";
import { shopInfo } from "@/lib/shop-info";

const empty = (): StorefrontView => ({
  name: "Shop",
  banners: [],
  collections: [],
  categories: [],
  artworks: [],
  creator: null,
  latest: [],
  preorders: [],
  asOf: Date.now(),
});
const render = () => renderToStaticMarkup(createElement(HomeContent));
const names = (html: string, list: ProductView[]) =>
  list.map((product) => html.indexOf(`sh-card-name">${product.name}`));
beforeEach(() => {
  state.home = empty();
});

it("긴 그림, 진열한 상품, 예약 진행표 순서로 이어지고 창문의 상품이 연결된다", () => {
  const { home } = sampleData;
  state.home = home;
  const html = render();
  const [first] = home.collections;
  const positions = names(html, first.products);
  expect(positions[0]).toBeGreaterThan(0);
  expect(positions).toEqual(positions.toSorted((a, b) => a - b));
  const spotted = [
    ...html.matchAll(/<a class="sh-spot"[^>]*href="([^"]+)"/g),
  ].map((match) => match[1]);
  for (const { alt, spots } of home.banners) {
    expect(html.indexOf(`alt="${alt}"`)).toBeGreaterThan(0);
    expect(html.indexOf(`alt="${alt}"`)).toBeLessThan(positions[0]);
    for (const { product } of spots)
      expect(spotted).toContain(`/products/${product.id}`);
  }
  expect(html.indexOf("sh-steps")).toBeGreaterThan(positions.at(-1)!);
});

it("등록한 것이 없으면 이름만 있는 첫 화면을 보여 주고 빈 사진을 두지 않는다", () => {
  const html = render();
  expect(html).toContain(shopInfo.name);
  expect(html).not.toContain("sh-rail");
  expect(html).not.toContain("<img");
  expect(html).not.toContain("sh-steps");
});

it("진열을 만들지 않았으면 바로 보내는 상품을 그림 아래에 둔다", () => {
  const { latest } = sampleData.home;
  state.home = { ...empty(), latest };
  expect(names(render(), latest)[0]).toBeGreaterThan(0);
});
