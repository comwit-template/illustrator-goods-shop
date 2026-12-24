"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMobile } from "@comwit/ui";
import { shopInfo } from "@/lib/shop-info";
import { useHydrated } from "@/lib/use-hydrated";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";

// Non-tab desktop routes have no mobile back bar. Keep their navigation in the group.
export function DesktopShopNavigation() {
  const { isMobile, detected } = useMobile();
  return detected && !isMobile ? <StoreNavigation showMenu /> : null;
}

export function ShopHeader() {
  const { isMobile } = useMobile();
  return <StoreNavigation showMenu={!isMobile} />;
}

export const MENU = [
  ["/products", "상품"],
  ["/preorder", "예약 판매"],
  ["/works", "그림 모음"],
  ["/about", "작가"],
] as const;

/** 홈에서는 긴 그림 위의 큰 이름이 머리글 이름을 대신한다. */
function StoreNavigation({ showMenu }: { showMenu: boolean }) {
  const path = usePathname();
  const home = path === "/";
  return (
    <header className="shop-header" data-home={home || undefined}>
      <Link href="/" className="shop-wordmark" hidden={home && showMenu}>
        {shopInfo.name}
      </Link>
      {showMenu ? (
        <nav aria-label="쇼핑 메뉴">
          {MENU.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      ) : null}
      <div className="sh-header-end">
        {showMenu ? (
          <>
            <CartLink />
            <Link href="/account">내 계정</Link>
          </>
        ) : (
          <>
            <Link href="/works">그림</Link>
            <Link href="/about">작가</Link>
          </>
        )}
      </div>
    </header>
  );
}

function CartLink() {
  const me = useUser((s) => s.me?.data);
  const cart = useCart((s) => (me ? s.cart.load(me.id) : s.cart)?.data);
  const hydrated = useHydrated();
  const count = hydrated
    ? (cart?.items?.reduce((sum, line) => sum + line.quantity, 0) ?? 0)
    : 0;
  return (
    <Link href="/cart">
      장바구니{count > 0 && <b aria-label={`${count}개`}>{count}</b>}
    </Link>
  );
}
