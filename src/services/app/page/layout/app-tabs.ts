import { Hourglass, House, ShoppingBag, Store, UserRound } from "lucide-react";
import type { AppTab } from "@/lib/components/ui/tab-bar";

/**
 * The single tab definition, passed to <AppShell tabs={APP_TABS}> in layout/client.tsx.
 * Array order controls tab order and transition direction; do not duplicate this list.
 * Each tab corresponds to a page.tsx under src/app/(app)/(top-level)/.
 */
export const APP_TABS: readonly AppTab[] = [
  { href: "/", label: "홈", icon: House },
  { href: "/products", label: "상품", icon: Store },
  { href: "/preorder", label: "예약", icon: Hourglass },
  { href: "/cart", label: "장바구니", icon: ShoppingBag },
  { href: "/account", label: "내 계정", icon: UserRound },
];

/** Tab hrefs in order, for custom rules: appTransitions(APP_TAB_PATHS, { transitions }). */
export const APP_TAB_PATHS: readonly string[] = APP_TABS.map((tab) => tab.href);
