import Link from "next/link";
import { shopInfo } from "@/lib/shop-info";
import { sampleShop } from "@/lib/shop-mode";

/** 가게 정보. 내용은 `src/lib/shop-info.ts` 에서 고친다. */
export function ShopFooter() {
  return (
    <footer className="shop-footer">
      <strong>{shopInfo.name}</strong>
      <nav aria-label="하단 메뉴">
        <Link href="/products">상품</Link>
        <Link href="/preorder">예약 판매</Link>
        <Link href="/works">그림 모음</Link>
        <Link href="/about">작가</Link>
        <Link href="/account/orders">주문 조회</Link>
      </nav>
      <p>
        {shopInfo.company} · 대표 {shopInfo.owner} · 사업자등록번호{" "}
        {shopInfo.businessNumber} · 통신판매업 {shopInfo.mailOrderNumber}
        <br />
        {[shopInfo.address, shopInfo.hours, shopInfo.phone, shopInfo.email]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {sampleShop && (
        <p>
          견본 상점이에요. 작가와 상품은 실제가 아니고, 주문하거나 결제되지
          않아요.
        </p>
      )}
    </footer>
  );
}
