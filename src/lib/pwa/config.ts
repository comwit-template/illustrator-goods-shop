import { shopInfo } from "@/lib/shop-info";

// Shared by manifest, metadata and install banner.
export const PWA_CONFIG = {
  name: shopInfo.name,
  shortName: shopInfo.name,
  description: shopInfo.description,
  startUrl: "/",
  backgroundColor: "#f4f1e8",
  themeColor: "#f4f1e8",
} as const;
