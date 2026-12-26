import type { Creator } from "@/lib/storefront";

/** 작가의 큰 사진. 휴대폰에서는 따로 올린 세로 사진이 나온다. */
export function ArtistPhoto({
  creator: { name, image, phoneImage },
  eager,
}: {
  creator: Creator;
  eager?: boolean;
}) {
  const photo = image ?? phoneImage;
  if (!photo) return <span className="sh-photo-empty" aria-hidden="true" />;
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
        src={photo.url}
        width={photo.width}
        height={photo.height}
        alt={`${name || "작가"} 소개`}
        loading={eager ? "eager" : "lazy"}
      />
    </picture>
  );
}
