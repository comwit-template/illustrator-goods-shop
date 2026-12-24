import type { Creator } from "@/lib/storefront";

/** 작가의 큰 사진. 휴대폰에서는 따로 올린 세로 사진이 나온다. */
export function ArtistPhoto({
  creator: { name, image, phoneImage },
  eager,
}: {
  creator: Creator;
  eager?: boolean;
}) {
  if (!image) return null;
  return (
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
        alt={`그림을 그리는 ${name || "작가"}의 손`}
        loading={eager ? "eager" : "lazy"}
      />
    </picture>
  );
}
