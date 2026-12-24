"use client";
import type { Creator } from "@/lib/storefront";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Textarea } from "@/lib/components/ui/textarea";
import { TextField } from "@/lib/components/ui/text-field";
import { ImageField } from "@/services/admin/_components";

/** 홈 아래와 소개 화면에 나오는 작가 소개. */
export function CreatorFields({
  creator,
  onChange,
}: {
  creator: Creator;
  onChange(creator: Creator): void;
}) {
  const set = (patch: Partial<Creator>) => onChange({ ...creator, ...patch });
  return (
    <section className="space-y-3 border border-border p-4">
      <h3 className="text-title-md">작가 소개</h3>
      <TextField label="이름">
        <Input
          value={creator.name}
          maxLength={40}
          onChange={(event) => set({ name: event.target.value })}
        />
      </TextField>
      <TextField label="큰 글씨 한 문장">
        <Input
          value={creator.headline}
          maxLength={80}
          onChange={(event) => set({ headline: event.target.value })}
        />
      </TextField>
      <TextField
        label="소개글"
        helperText="빈 줄로 문단을 나눕니다. 첫 문단은 홈에도 나옵니다."
      >
        <Textarea
          rows={6}
          value={creator.text}
          maxLength={2000}
          onChange={(event) => set({ text: event.target.value })}
        />
      </TextField>
      {(
        [
          ["image", "큰 사진"],
          ["phoneImage", "휴대폰 세로 사진"],
          ["second", "두 번째 사진"],
        ] as const
      ).map(([key, label]) => {
        const image = creator[key];
        return (
          <div key={key} className="space-y-2">
            {image && (
              <div className="flex items-end gap-3">
                <img
                  src={image.thumb ?? image.url}
                  width={image.width}
                  height={image.height}
                  alt={`소개 ${label}`}
                  className="h-28 w-auto"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => set({ [key]: undefined })}
                >
                  사진 제거
                </Button>
              </div>
            )}
            <ImageField
              label={image ? `${label} 바꾸기` : label}
              onImage={(next) => set({ [key]: next })}
            />
          </div>
        );
      })}
      {creator.links.map((link, index) => {
        const change = (patch: Partial<typeof link>) =>
          set({
            links: creator.links.map((item, i) =>
              i === index ? { ...item, ...patch } : item,
            ),
          });
        return (
          <div key={index} className="grid grid-cols-[1fr_2fr_auto] gap-2">
            <Input
              aria-label={`채널 ${index + 1} 이름`}
              placeholder="Instagram"
              maxLength={30}
              value={link.label}
              onChange={(event) => change({ label: event.target.value })}
            />
            <Input
              aria-label={`채널 ${index + 1} 주소`}
              placeholder="https://"
              maxLength={300}
              value={link.url}
              onChange={(event) => change({ url: event.target.value })}
            />
            <Button
              variant="ghost"
              onClick={() =>
                set({ links: creator.links.filter((_, i) => i !== index) })
              }
            >
              삭제
            </Button>
          </div>
        );
      })}
      <Button
        variant="outline"
        disabled={creator.links.length >= 8}
        onClick={() =>
          set({ links: [...creator.links, { label: "", url: "https://" }] })
        }
      >
        채널 추가
      </Button>
    </section>
  );
}
