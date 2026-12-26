"use client";
import Link from "next/link";
import { ArrowRightIcon } from "@comwit/ui/icons";
import {
  compareSale,
  momentLabel,
  shortDay,
  saleAt,
  stepAt,
  type ProductView,
} from "@/lib/commerce";
import { ArtistPhoto } from "@/services/app/_components/artist-photo";
import { ProductCard } from "@/services/app/_components/product-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { Steps } from "@/services/app/_components/steps";
import { useNow } from "@/services/app/_components/use-now";
import { useCatalog } from "@/services/app/state/catalog";
import { NightWalk } from "./night-walk";

export function HomeContent() {
  const home = useCatalog((s) => s.home.suspend()).data;
  const now = useNow(home?.asOf ?? 0);
  if (!home) return null;
  // 관리자가 진열을 만들지 않았으면 바로 보내는 상품을 최근에 올린 순서로 놓는다.
  const [first, ...rest] = home.collections.length
    ? home.collections
    : [{ title: "새로 올린 상품", image: undefined, products: home.latest }];
  // 주문받는 것과 만드는 것을 먼저, 곧 여는 것을 뒤에 놓는다. 보내기 시작한 예약은 홈에서 뺀다.
  const steps = home.preorders.map((product) => {
    const { round } = saleAt(product.rounds, now);
    return { product, step: round && stepAt(round, now) };
  });
  const next = home.preorders
    .filter(
      (p) =>
        saleAt(p.rounds, now).state === "open" &&
        p.skus.some((s) => s.active && s.available > 0),
    )
    .toSorted((a, b) => compareSale(a.rounds, b.rounds, now))[0];
  const closing = next && saleAt(next.rounds, now).round;
  const making = [
    ...steps.filter(({ step }) => step && step !== "ship"),
    ...steps.filter(({ step }) => !step),
  ].map(({ product }) => product);
  return (
    <main className="shop-home">
      <NightWalk banners={home.banners} />
      {closing && (
        <Link href={`/products/${next.id}`} className="sh-next">
          <strong>
            {next.name} · {next.priceLabel}
          </strong>
          <span>예약 마감 {momentLabel(closing.closesAt, now)}</span>
          <span>발송 예정일 {shortDay(closing.shipsOn)}</span>
          <ArrowRightIcon aria-hidden="true" />
        </Link>
      )}
      {first.products.length > 0 && <Shelf section={first} first />}
      {making.length > 0 && <Making products={making.slice(0, 3)} now={now} />}
      {home.artworks.length > 0 && (
        <section className="sh-wall">
          <div className="sh-heading">
            <h2>그림 모음</h2>
            <Link href="/works" className="sh-more">
              모두 보기 <ArrowRightIcon />
            </Link>
          </div>
          <ul>
            {home.artworks.slice(3, 9).map(({ image, hour, title }) => (
              <li key={image.url}>
                <Link href="/works">
                  <img
                    src={image.thumb ?? image.url}
                    width={image.width}
                    height={image.height}
                    alt=""
                    loading="lazy"
                  />
                  <span>
                    <b>{hour}</b> {title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {rest.map((section, index) => (
        <Shelf key={section.title + index} section={section} />
      ))}
      {home.creator &&
        (home.creator.name ||
          home.creator.headline ||
          home.creator.text ||
          home.creator.image ||
          home.creator.phoneImage) && (
          <section className="sh-hand">
            <ArtistPhoto creator={home.creator} />
            <div>
              <h2>{home.creator.headline}</h2>
              <p>{home.creator.text.split("\n\n")[0]}</p>
              <Link href="/about" className="sh-more">
                작가 {home.creator.name || "소개"} <ArrowRightIcon />
              </Link>
            </div>
          </section>
        )}
      <ShopFooter />
    </main>
  );
}

function Shelf({
  section: { title, image, products },
  first,
}: {
  section: {
    title: string;
    image?: ProductView["images"][number];
    products: ProductView[];
  };
  first?: boolean;
}) {
  return (
    <section className={first ? "shop-section sh-first" : "shop-section"}>
      <div className="sh-heading">
        <h2>{title}</h2>
        <Link href="/products" className="sh-more">
          상품 모두 보기 <ArrowRightIcon />
        </Link>
      </div>
      {image && (
        <img
          className="sh-shelf-photo"
          src={image.url}
          width={image.width}
          height={image.height}
          alt=""
          loading="lazy"
        />
      )}
      <ul className="shop-product-grid">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Making({ products, now }: { products: ProductView[]; now: number }) {
  return (
    <section className="shop-section sh-making">
      <div className="sh-heading">
        <h2>예약 판매</h2>
        <Link href="/preorder" className="sh-more">
          진행표 보기 <ArrowRightIcon />
        </Link>
      </div>
      <ul>
        {products.map((product) => (
          <PreorderRow key={product.id} product={product} now={now} />
        ))}
      </ul>
    </section>
  );
}

/** 예약 판매 한 줄. 사진과 이름 옆에 진행표가 놓인다. 홈과 예약 판매 화면이 함께 쓴다. */
export function PreorderRow({
  product,
  now,
  children,
}: {
  product: ProductView;
  now: number;
  children?: React.ReactNode;
}) {
  const { round } = saleAt(product.rounds, now);
  if (!round) return null;
  const image = product.images[0];
  return (
    <li className="sh-row">
      <Link href={`/products/${product.id}`}>
        {image && (
          <img
            src={image.thumb ?? image.url}
            width={image.width}
            height={image.height}
            alt=""
            loading="lazy"
          />
        )}
        <span>
          <b>{product.name}</b>
          {product.priceLabel}
        </span>
      </Link>
      <Steps round={round} now={now} showDates />
      {children}
    </li>
  );
}
