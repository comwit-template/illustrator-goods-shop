"use client";
import { ArrowDown, ArrowUp, Trash2, X } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import type { ProductView } from "@/lib/commerce";
import type { StorefrontInput } from "@/lib/storefront";
import { ImageField } from "@/services/admin/_components";
import { ProductPicker } from "./product-picker";

type Artwork = NonNullable<StorefrontInput["artworks"]>[number];

/** 그림 모음에 거는 그림. 그림이 들어간 상품을 이어 두면 크게 볼 때 함께 나온다. */
export function ArtworkFields({
  artworks,
  products,
  onChange,
}: {
  artworks: Artwork[];
  products: Pick<ProductView, "id" | "name">[];
  onChange(artworks: Artwork[]): void;
}) {
  const update = (index: number, patch: Partial<Artwork>) =>
    onChange(
      artworks.map((art, i) => (i === index ? { ...art, ...patch } : art)),
    );
  const swap = (index: number, other: number) => {
    const next = [...artworks];
    [next[index], next[other]] = [next[other], next[index]];
    onChange(next);
  };
  return (
    <section className="space-y-3 border border-border p-4">
      <h3 className="text-title-md">그림 모음</h3>
      {artworks.map((art, index) => {
        const name = art.title || `그림 ${index + 1}`;
        return (
          <div key={art.image.url + index} className="flex gap-4">
            <img
              src={art.image.thumb ?? art.image.url}
              width={art.image.width}
              height={art.image.height}
              alt=""
              className="h-32 w-auto"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="grid grid-cols-[6rem_1fr] gap-2">
                <Input
                  aria-label={`${name} 시각`}
                  placeholder="23:15"
                  maxLength={20}
                  value={art.hour}
                  onChange={(event) =>
                    update(index, { hour: event.target.value })
                  }
                />
                <Input
                  aria-label={`${name} 제목`}
                  placeholder="제목"
                  maxLength={60}
                  value={art.title}
                  onChange={(event) =>
                    update(index, { title: event.target.value })
                  }
                  required
                />
              </div>
              <Input
                aria-label={`${name} 설명`}
                placeholder="한 문장"
                maxLength={300}
                value={art.text}
                onChange={(event) =>
                  update(index, { text: event.target.value })
                }
              />
              <div className="flex flex-wrap items-center gap-2">
                {art.productIds.map((id) => {
                  const product = products.find((item) => item.id === id);
                  return (
                    <Button
                      key={id}
                      size="sm"
                      variant="secondary"
                      aria-label={`${name}에서 ${product?.name ?? "상품"} 빼기`}
                      onClick={() =>
                        update(index, {
                          productIds: art.productIds.filter(
                            (item) => item !== id,
                          ),
                        })
                      }
                    >
                      {product?.name ?? "숨긴 상품"} <X />
                    </Button>
                  );
                })}
                {art.productIds.length < 8 && (
                  <ProductPicker
                    label={`${name}에 상품 잇기`}
                    products={products.filter(
                      ({ id }) => !art.productIds.includes(id),
                    )}
                    value=""
                    onChange={(id) =>
                      update(index, { productIds: [...art.productIds, id] })
                    }
                  />
                )}
              </div>
            </div>
            <div className="flex flex-col">
              <Button
                size="icon"
                variant="ghost"
                aria-label={`${name} 앞으로`}
                disabled={index === 0}
                onClick={() => swap(index, index - 1)}
              >
                <ArrowUp />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`${name} 뒤로`}
                disabled={index === artworks.length - 1}
                onClick={() => swap(index, index + 1)}
              >
                <ArrowDown />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`${name} 빼기`}
                onClick={() => onChange(artworks.filter((_, i) => i !== index))}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        );
      })}
      <ImageField
        label="그림 추가"
        helperText="흰 바탕에 그린 세로 그림(3:4)이 잘 맞습니다. 최대 60장."
        disabled={artworks.length >= 60}
        onImage={(image) =>
          onChange([
            ...artworks,
            { image, title: "", hour: "", text: "", productIds: [] },
          ])
        }
      />
    </section>
  );
}
