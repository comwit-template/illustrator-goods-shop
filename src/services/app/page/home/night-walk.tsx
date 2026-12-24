"use client";

import Link from "next/link";
import { useRef, useState, type PointerEvent } from "react";
import { Button } from "@/lib/components/ui/button";
import { shopInfo } from "@/lib/shop-info";
import type { StorefrontView } from "@/lib/storefront";
import { storefrontText as text } from "@/lib/ui-text";
import { clockAt, positionAt } from "./clock";

/**
 * 저녁에서 새벽으로 옆으로 흐르는 긴 그림. 이름은 하늘에 멈춰 있고 그림만 지나간다.
 * 창문에 놓은 상품은 그림 위에 이름표로 나오고, 누르면 그 상품으로 간다.
 */
export function NightWalk({ banners }: { banners: StorefrontView["banners"] }) {
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [position, setPosition] = useState(0);
  const titles = banners.map((banner) => banner.title ?? "");
  const current = Math.min(Math.round(position), banners.length - 1);

  /** 장마다 맨 앞에 올 때의 스크롤 자리. 끝까지 넘겨도 맨 앞에 오지 못하는 장은 끝에 맞춘다. */
  function stops() {
    const el = rail.current;
    if (!el) return [];
    const end = el.scrollWidth - el.clientWidth;
    const panels = [...el.querySelectorAll<HTMLElement>("[data-panel]")];
    return panels.map((panel, index) =>
      index === panels.length - 1 ? end : Math.min(panel.offsetLeft, end),
    );
  }
  function go(index: number) {
    rail.current?.scrollTo({
      left: stops()[index],
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  const track = () =>
    setPosition(positionAt(stops(), rail.current?.scrollLeft ?? 0));
  // 마우스로 잡고 끌 수 있게 한다. 손가락은 브라우저가 알아서 넘긴다.
  const start = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = {
      x: event.clientX,
      left: rail.current?.scrollLeft ?? 0,
      moved: false,
    };
  };
  const move = (event: PointerEvent) => {
    const held = drag.current;
    if (!held || !rail.current) return;
    const by = event.clientX - held.x;
    if (!held.moved && Math.abs(by) < 6) return;
    held.moved = true;
    rail.current.dataset.dragging = "";
    rail.current.scrollLeft = held.left - by;
  };
  const end = () => {
    if (rail.current) delete rail.current.dataset.dragging;
    // 끌고 나서 생기는 click 이 지나간 뒤에 놓는다.
    window.setTimeout(() => (drag.current = null));
  };

  return (
    <section
      aria-label={text.banners}
      className="sh-night"
      data-empty={!banners.length || undefined}
    >
      <div className="sh-night-view">
        <div className="sh-masthead">
          <h1>{shopInfo.name}</h1>
          {titles[0] && <p aria-hidden="true">{clockAt(titles, position)}</p>}
        </div>
        {banners.length > 0 && (
          <div
            className="sh-rail"
            ref={rail}
            onScroll={track}
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerLeave={end}
            onDragStart={(event) => event.preventDefault()}
            onClickCapture={(event) => {
              if (!drag.current?.moved) return;
              event.preventDefault();
              event.stopPropagation();
            }}
          >
            {banners.map(({ image, phoneImage, alt, href, spots }, index) => (
              <div className="sh-panel" data-panel key={image.url + index}>
                <Link href={href} className="sh-scene" draggable={false}>
                  <picture>
                    {phoneImage && (
                      <source
                        media="(max-width: 767px)"
                        srcSet={phoneImage.url}
                        width={phoneImage.width}
                        height={phoneImage.height}
                      />
                    )}
                    <img
                      src={image.url}
                      width={image.width}
                      height={image.height}
                      alt={alt}
                      draggable={false}
                      loading={index < 2 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "auto"}
                    />
                  </picture>
                </Link>
                {spots.map(({ product, x, y, phoneX, phoneY }, i) => (
                  <Link
                    key={product.id + i}
                    href={`/products/${product.id}`}
                    className="sh-spot"
                    draggable={false}
                    data-pc-only={phoneX === undefined || undefined}
                    style={
                      {
                        "--x": x,
                        "--y": y,
                        "--phone-x": phoneX ?? x,
                        "--phone-y": phoneY ?? y,
                      } as React.CSSProperties
                    }
                  >
                    <span>
                      {product.name}
                      <small>{product.priceLabel}</small>
                    </span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
      {banners.length > 1 && (
        <ol className="sh-hours">
          {banners.map(({ image, title, text: line }, index) => (
            <li key={image.url + index}>
              <Button
                variant="plain"
                size="none"
                aria-current={index === current ? "true" : undefined}
                aria-label={`${title ?? index + 1} ${line ?? ""} 그림으로 넘기기`}
                onClick={() => go(index)}
              >
                <b>{title}</b>
                <span>{line}</span>
              </Button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
