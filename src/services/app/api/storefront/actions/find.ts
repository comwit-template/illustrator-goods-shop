"use server";
import { createAction } from "@/lib/utils";
import {
  storefrontRepository,
  catalogRepository,
  CommerceError,
} from "@/server/repository";
import {
  storefrontSchema,
  emptyStorefront,
  productLink,
  type StorefrontView,
} from "@/lib/storefront";
import type { ProductView } from "@/lib/commerce";
import {
  commerceAction,
  presentCategory,
  presentProduct,
} from "@/server/commerce";
import { config } from "@/server/config";
async function _find(): Promise<StorefrontView> {
  return commerceAction(async () => {
    const raw = await storefrontRepository.find();
    const content = raw
      ? storefrontSchema.parse(JSON.parse(raw))
      : emptyStorefront();
    const banners = content.banners.filter((banner) => banner.enabled);
    const ids = new Set([
      ...content.collections.flatMap((section) => section.productIds),
      ...(content.artworks ?? []).flatMap((artwork) => artwork.productIds),
      ...banners.flatMap((banner) =>
        (banner.spots ?? []).map((s) => s.productId),
      ),
    ]);
    const products = new Map<string, ProductView>();
    await Promise.all(
      [...ids].map(async (id) => {
        try {
          products.set(
            id,
            presentProduct(await catalogRepository.findById(id, true)),
          );
        } catch (error) {
          // 내리거나 지운 상품은 자리에서 빠진다.
          if (!(error instanceof CommerceError && error.code === "NOT_FOUND"))
            throw error;
        }
      }),
    );
    const listed = (productIds: string[]) =>
      [...new Set(productIds)].flatMap((id) => products.get(id) ?? []);
    const [latest, preorders] = await Promise.all(
      (["ready", "preorder"] as const).map((sale) =>
        catalogRepository.findAll(
          { search: "", status: "", sale },
          { page: 1, limit: 12 },
          true,
        ),
      ),
    );
    return {
      name: config.SHOP_NAME,
      creator: content.creator ?? null,
      latest: latest.items.map(presentProduct),
      preorders: preorders.items.map(presentProduct),
      asOf: Date.now(),
      banners: banners.map((banner) => ({
        ...banner,
        spots: (banner.spots ?? []).flatMap(({ productId, ...spot }) =>
          listed([productId]).map((product) => ({
            ...spot,
            product: productLink(product),
          })),
        ),
      })),
      collections: content.collections
        .map(({ title, image, productIds }) => ({
          title,
          image,
          products: listed(productIds),
        }))
        .filter((section) => section.products.length > 0),
      artworks: (content.artworks ?? []).map(({ productIds, ...artwork }) => ({
        ...artwork,
        products: listed(productIds).map(productLink),
      })),
      categories: (await catalogRepository.findCategories()).map(
        presentCategory,
      ),
    };
  });
}
export const find = createAction(_find);
