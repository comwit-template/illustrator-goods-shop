"use client";
import Link from "next/link";
import { ArrowRightIcon } from "@comwit/ui/icons";
import { useUser } from "@/services/app/state/user";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { sampleShop } from "@/lib/shop-mode";
const LINKS = [
  ["/account/orders", "주문 내역"],
  ["/cart", "장바구니"],
  ["/preorder", "예약 판매"],
  ["/works", "그림 모음"],
  ["/about", "작가"],
];
export default function Account() {
  const user = useUser((s) => ({
    me: s.me.data,
    busy: s.isLoading,
    actions: s.actions,
  }));
  return (
    <AppScreen>
      <main className="shop-section sh-narrow">
        <h1 className="shop-page-title">내 계정</h1>
        {user.me ? (
          <>
            <p>{user.me.name}</p>
            <nav className="sh-links" aria-label="내 계정 메뉴">
              {LINKS.map(([href, label]) => (
                <Link key={href} href={href}>
                  {label} <ArrowRightIcon />
                </Link>
              ))}
            </nav>
            {sampleShop ? (
              <p className="text-body-sm text-soft-foreground">
                로그인 없이 이용할 수 있습니다. 견본 주문은 이 브라우저에만
                저장하며 실제 결제와 배송은 없습니다.
              </p>
            ) : (
              <Button
                variant="outline"
                size="lg"
                disabled={user.busy}
                onClick={() => void user.actions.signOut()}
              >
                로그아웃
              </Button>
            )}
          </>
        ) : (
          <div className="flex gap-3">
            <Button asChild size="lg">
              <Link href="/login">로그인</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/signup">회원가입</Link>
            </Button>
          </div>
        )}
      </main>
    </AppScreen>
  );
}
