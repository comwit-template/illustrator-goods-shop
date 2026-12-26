"use client";
import Link from "next/link";
import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { ArtistPhoto } from "@/services/app/_components/artist-photo";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCatalog } from "@/services/app/state/catalog";

/** 작가 소개. 내용은 관리자 연결 설정의 "작가 소개"에서 고친다. */
export default function About() {
  return (
    <AppScreen>
      <main className="shop-section">
        <Suspense fallback={<div className="shop-loading" role="status" />}>
          <Creator />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}
function Creator() {
  const creator = useCatalog((s) => s.home.suspend()).data?.creator;
  if (
    !creator ||
    (!creator.text &&
      !creator.headline &&
      !creator.name &&
      !creator.image &&
      !creator.phoneImage &&
      !creator.second &&
      !creator.links.length)
  )
    return <EmptyState title="아직 소개가 없어요." />;
  const [first, ...rest] = creator.text.split(/\n{2,}/);
  return (
    <article className="sh-about">
      <ArtistPhoto creator={creator} eager />
      <div>
        {creator.name && creator.headline && <p>작가 {creator.name}</p>}
        <h1>{creator.headline || creator.name || "작가 소개"}</h1>
        <p>{first}</p>
        {creator.links.length > 0 && (
          <ul>
            {creator.links.map(({ label, url }) => (
              <li key={url}>
                <Link href={url} target="_blank" rel="noreferrer">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      {(rest.length > 0 || creator.second) && (
        <div className="sh-about-rest">
          <div>
            {rest.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {creator.second && (
            <img
              src={creator.second.url}
              width={creator.second.width}
              height={creator.second.height}
              alt=""
              loading="lazy"
            />
          )}
        </div>
      )}
    </article>
  );
}
