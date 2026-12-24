"use client";
import { useState, type MouseEvent } from "react";
import { MapPin, Trash2 } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import type { ProductView } from "@/lib/commerce";
import type { ImageAsset } from "@/lib/image";
import type { StorefrontInput } from "@/lib/storefront";
import { ProductPicker } from "./product-picker";

type Banner = StorefrontInput["banners"][number];
type Spot = NonNullable<Banner["spots"]>[number];

/** 그림 속 창문에 놓을 상품. 상품을 고르고 그림에서 자리를 누르면 그곳에 놓인다. */
export function SpotFields({
  banner,
  products,
  onChange,
}: {
  banner: Banner;
  products: Pick<ProductView, "id" | "name">[];
  onChange(spots: Spot[]): void;
}) {
  const { spots = [], image, phoneImage } = banner;
  const [active, setActive] = useState(0);
  const update = (patch: Partial<Spot>, index = active) =>
    onChange(
      spots.map((spot, i) => (i === index ? { ...spot, ...patch } : spot)),
    );
  const place = (phone: boolean) => (event: MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const percent = (value: number, size: number) =>
      Math.round(Math.min(100, Math.max(0, (value / size) * 100)) * 10) / 10;
    const x = percent(event.clientX - box.left, box.width);
    const y = percent(event.clientY - box.top, box.height);
    update(phone ? { phoneX: x, phoneY: y } : { x, y });
  };
  return (
    <div className="space-y-3" role="group" aria-label="창문에 놓은 상품">
      <p className="text-label">창문에 놓은 상품</p>
      {spots.map((spot, index) => (
        <div key={index} className="flex items-center gap-2">
          <Button
            size="icon"
            variant={index === active ? "default" : "outline"}
            aria-label={`${index + 1}번 상품 자리 정하기`}
            aria-pressed={index === active}
            onClick={() => setActive(index)}
          >
            <MapPin />
          </Button>
          <ProductPicker
            label={`${index + 1}번 상품`}
            products={products}
            value={spot.productId}
            onChange={(productId) => update({ productId }, index)}
          />
          <Button
            size="icon"
            variant="ghost"
            aria-label={`${index + 1}번 상품 빼기`}
            onClick={() => {
              onChange(spots.filter((_, i) => i !== index));
              setActive(0);
            }}
          >
            <Trash2 />
          </Button>
        </div>
      ))}
      {spots.length > 0 && (
        <div className="flex items-start gap-3">
          <Preview
            label="PC 그림에서 자리 누르기"
            image={image}
            active={active}
            points={spots.map(({ x, y }) => [x, y])}
            onClick={place(false)}
          />
          {phoneImage && (
            <Preview
              label="휴대폰 그림에서 자리 누르기"
              image={phoneImage}
              active={active}
              points={spots.map(({ phoneX, phoneY }) => [phoneX, phoneY])}
              onClick={place(true)}
            />
          )}
        </div>
      )}
      <Button
        size="sm"
        variant="outline"
        disabled={spots.length >= 8 || !products.length}
        onClick={() => {
          onChange([
            ...spots,
            { productId: products[0].id, x: 50, y: 60, phoneX: 50, phoneY: 60 },
          ]);
          setActive(spots.length);
        }}
      >
        상품 놓기
      </Button>
    </div>
  );
}

function Preview({
  label,
  image,
  points,
  active,
  onClick,
}: {
  label: string;
  image: ImageAsset;
  points: [x?: number, y?: number][];
  active: number;
  onClick(event: MouseEvent<HTMLButtonElement>): void;
}) {
  return (
    <Button
      variant="plain"
      size="none"
      aria-label={label}
      className="relative block h-44 cursor-crosshair border border-border"
      onClick={onClick}
    >
      <img
        src={image.url}
        width={image.width}
        height={image.height}
        alt=""
        className="h-full w-auto"
      />
      {points.map(([x, y], index) =>
        x === undefined || y === undefined ? null : (
          <span
            key={index}
            aria-hidden="true"
            className={`absolute grid size-5 -translate-1/2 place-items-center rounded-full text-caption ${index === active ? "bg-primary text-primary-foreground" : "border border-primary bg-background"}`}
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            {index + 1}
          </span>
        ),
      )}
    </Button>
  );
}
