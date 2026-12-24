"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@comwit/ui/icons";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/lib/components/ui/dialog";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCatalog } from "@/services/app/state/catalog";

/** 그림 모음. 그림을 누르면 크게 열리고, 그 그림이 들어간 상품으로 이어진다. 관리자 연결 설정의 "그림 모음"에서 고친다. */
export default function Works() {
  return (
    <AppScreen>
      <main className="shop-section">
        <h1 className="shop-page-title">그림 모음</h1>
        <Suspense fallback={<div className="shop-loading" role="status" />}>
          <Wall />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}

function Wall() {
  const artworks = useCatalog((s) => s.home.suspend()).data?.artworks ?? [];
  const [index, setIndex] = useState<number | null>(null);
  const shown = index === null ? undefined : artworks[index];
  if (!artworks.length)
    return <EmptyState title="아직 걸어 둔 그림이 없어요." />;
  const step = (by: number) =>
    setIndex((now) => ((now ?? 0) + by + artworks.length) % artworks.length);
  return (
    <>
      <ul className="sh-works">
        {artworks.map(({ image, hour, title }, i) => (
          <li key={image.url + i}>
            <Button
              variant="plain"
              size="none"
              aria-label={`${title} 크게 보기`}
              onClick={() => setIndex(i)}
            >
              <img
                src={image.url}
                width={image.width}
                height={image.height}
                alt=""
                loading={i < 4 ? "eager" : "lazy"}
              />
              <span>
                <b>{hour}</b> {title}
              </span>
            </Button>
          </li>
        ))}
      </ul>
      <Dialog
        open={Boolean(shown)}
        onOpenChange={(open) => !open && setIndex(null)}
      >
        {shown && (
          <DialogContent
            className="sh-viewer"
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") step(-1);
              if (event.key === "ArrowRight") step(1);
            }}
          >
            <img
              src={shown.image.url}
              width={shown.image.width}
              height={shown.image.height}
              alt={shown.title}
            />
            <div>
              <b className="sh-type">{shown.hour}</b>
              <DialogTitle>{shown.title}</DialogTitle>
              <DialogDescription>{shown.text}</DialogDescription>
              {shown.products.length > 0 && (
                <ul>
                  {shown.products.map(({ id, name, priceLabel, images }) => (
                    <li key={id}>
                      <Link href={`/products/${id}`}>
                        {images[0] && (
                          <img
                            src={images[0].thumb ?? images[0].url}
                            width={images[0].width}
                            height={images[0].height}
                            alt=""
                          />
                        )}
                        <span>
                          {name}
                          <small>{priceLabel}</small>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <nav aria-label="그림 넘기기">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="이전 그림"
                  onClick={() => step(-1)}
                >
                  <ChevronLeftIcon />
                </Button>
                <span>
                  {index! + 1} / {artworks.length}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="다음 그림"
                  onClick={() => step(1)}
                >
                  <ChevronRightIcon />
                </Button>
              </nav>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
