import { z } from "zod";
import type { ImageAsset } from "@/lib/image";
import {
  imageSchema,
  entityId,
  type ProductView,
  type CategoryView,
} from "@/lib/commerce";
// Keep links inside this shop; reject protocol-relative and script URLs.
export const storefrontHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => /^\/(?!\/)/.test(value) && !/[\\\u0000-\u0020]/.test(value),
    "쇼핑몰 내부 주소를 입력해주세요.",
  );
export const creatorSchema = z.object({
  name: z.string().trim().max(40).default(""),
  /** 큰 글씨로 나오는 한 문장. */
  headline: z.string().trim().max(80).default(""),
  text: z.string().trim().max(2000).default(""),
  image: imageSchema.optional(),
  /** 휴대폰에서 대신 나오는 세로 사진(4:5). 비우면 큰 사진을 잘라 쓴다. */
  phoneImage: imageSchema.optional(),
  /** 소개 화면에 이어지는 두 번째 사진. */
  second: imageSchema.optional(),
  links: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(30),
        url: z
          .string()
          .trim()
          .max(300)
          .regex(
            /^https:\/\/[^\s\\]+$/,
            "https:// 로 시작하는 주소를 적어 주세요.",
          ),
      }),
    )
    .max(8)
    .default([]),
});
/** 그림 위에서 상품으로 이어지는 자리. 위치는 그림의 왼쪽 위에서 잰 퍼센트다. */
const spotSchema = z.object({
  productId: entityId,
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  /** 휴대폰 그림에서의 자리. 비우면 휴대폰에는 나오지 않는다. */
  phoneX: z.number().min(0).max(100).optional(),
  phoneY: z.number().min(0).max(100).optional(),
});
/** 그림 모음에 거는 그림 한 장. */
export const artworkSchema = z.object({
  image: imageSchema,
  title: z.string().trim().min(1).max(60),
  /** 그린 시각이나 해처럼 제목 앞에 작게 적는 말. */
  hour: z.string().trim().max(20).default(""),
  text: z.string().trim().max(300).default(""),
  /** 이 그림이 들어간 상품. */
  productIds: z.array(entityId).max(8).default([]),
});
export type Creator = z.infer<typeof creatorSchema>;
export const storefrontSchema = z.object({
  /** 홈 맨 위의 긴 그림. 한 장마다 이어 붙어 옆으로 흐른다. */
  banners: z
    .array(
      z.object({
        image: imageSchema,
        alt: z.string().trim().min(1).max(160),
        href: storefrontHref,
        enabled: z.boolean(),
        /** 휴대폰에서 대신 나오는 세로 그림(4:5). 비우면 큰 그림을 잘라 쓴다. */
        phoneImage: imageSchema.optional(),
        /** 그림 아래 줄에 적는 시각과 문구. */
        title: z.string().trim().max(60).optional(),
        text: z.string().trim().max(120).optional(),
        /** 창문에 놓은 상품. 누르면 그 상품으로 간다. */
        spots: z.array(spotSchema).max(8).optional(),
      }),
    )
    .max(12)
    .default([]),
  collections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        productIds: z.array(entityId).max(24),
        /** 상품과 함께 놓는 큰 사진. 비우면 상품만 나온다. */
        image: imageSchema.optional(),
      }),
    )
    .max(24)
    .default([]),
  /** 그림 모음. 앞에서부터 걸린다. */
  artworks: z.array(artworkSchema).max(60).optional(),
  /** 작가 소개. 홈 아래와 소개 화면에 나온다. */
  creator: creatorSchema.optional(),
});
export type StorefrontInput = z.infer<typeof storefrontSchema>;
/** 그림과 창문 위에 적는 상품의 이름, 값, 사진. */
export type ProductLink = Pick<
  ProductView,
  "id" | "name" | "priceLabel" | "images"
>;
export const productLink = ({
  id,
  name,
  priceLabel,
  images,
}: ProductView): ProductLink => ({
  id,
  name,
  priceLabel,
  images: images.slice(0, 1),
});
export type StorefrontView = {
  name: string;
  /** 한 줄로 이어지는 긴 그림. 순서대로 저녁에서 새벽으로 흐른다. */
  banners: (Omit<StorefrontInput["banners"][number], "spots"> & {
    spots: (Omit<z.infer<typeof spotSchema>, "productId"> & {
      product: ProductLink;
    })[];
  })[];
  collections: {
    title: string;
    image?: ImageAsset;
    products: ProductView[];
  }[];
  categories: CategoryView[];
  artworks: (Omit<z.infer<typeof artworkSchema>, "productIds"> & {
    products: ProductLink[];
  })[];
  creator: Creator | null;
  /** 바로 보내는 상품 가운데 최근에 올린 것. 관리자가 진열을 만들지 않았을 때 그림 아래에 놓인다. */
  latest: ProductView[];
  /** 예약 판매. 주문받는 것부터 먼저 닫히는 순서다. */
  preorders: ProductView[];
  asOf: number;
};
export const emptyStorefront = (): StorefrontInput => ({
  banners: [],
  collections: [],
});
