"use client";
import { useState } from "react";
import { CalendarPlus, Copy, Trash2 } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { DatePicker } from "@/lib/components/ui/date-picker";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
import { TimePicker } from "@/lib/components/ui/time-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/lib/components/ui/select";
import type { MakingStep, ProductInput, RoundInput } from "@/lib/commerce";
import { addDays, fromKst, kstDay, kstTime } from "@/lib/kst";

type Rounds = NonNullable<ProductInput["rounds"]>;
/** 시각이 아직 비어 있으면 기본 시각을 쓴다. 여는 시각은 오전 10시, 마감은 밤 11시 59분이다. */
const DEFAULT_TIME = { opensAt: "10:00", closesAt: "23:59" };

const MAKING = [
  { value: "print", label: "인쇄" },
  { value: "pack", label: "포장" },
  { value: "ship", label: "발송" },
];
const BY_DATE = "date";

/**
 * 예약 판매. 날짜와 시각은 모두 한국 시간이고, 그 시각이 되면 저절로 열리고 닫힌다.
 * 마감한 뒤의 단계는 날짜를 따라가고, 일이 늦거나 빠르면 "지금 단계"에서 직접 고른다. 하나도 없으면 늘 파는 상품이 된다.
 */
export function RoundEditor({
  rounds,
  waiting,
  onChange,
  onCopyPhones,
}: {
  rounds: Rounds;
  /** 다음에 열 때 알려 달라고 신청한 사람 수. */
  waiting?: number;
  onChange(rounds: Rounds): void;
  onCopyPhones?(): void;
}) {
  const [today] = useState(() => kstDay(new Date()));
  const update = (index: number, patch: Partial<RoundInput>) =>
    onChange(
      rounds.map((round, i) =>
        i === index ? ({ ...round, ...patch } as Rounds[number]) : round,
      ),
    );
  const moment = (
    index: number,
    key: "opensAt" | "closesAt",
    day: string,
    time: string,
  ) => {
    if (day)
      update(index, {
        [key]: fromKst(day, time || DEFAULT_TIME[key]).toISOString(),
      });
  };
  function add() {
    const last = rounds
      .map((round) => kstDay(new Date(round.closesAt)))
      .toSorted()
      .at(-1);
    const opens = addDays(last && last > today ? last : today, 1);
    onChange([
      ...rounds,
      {
        opensAt: fromKst(opens, DEFAULT_TIME.opensAt).toISOString(),
        closesAt: fromKst(
          addDays(opens, 6),
          DEFAULT_TIME.closesAt,
        ).toISOString(),
        printsOn: addDays(opens, 7),
        packsOn: addDays(opens, 14),
        shipsOn: addDays(opens, 17),
        step: null,
        note: "",
        customerLimit: null,
        totalLimit: null,
      },
    ]);
  }
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-title-lg">예약 판매</h2>
        <div className="flex items-center gap-2">
          {waiting ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onCopyPhones}
            >
              <Copy /> 알림 신청 {waiting}명
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={rounds.length >= 60}
            onClick={add}
          >
            <CalendarPlus /> 예약 추가
          </Button>
        </div>
      </div>
      {rounds.length === 0 && (
        <p className="text-body-sm text-muted-foreground">
          예약이 없으면 늘 팔고 바로 보내는 상품이에요.
        </p>
      )}
      {rounds.map((round, index) => {
        const name = `예약 ${index + 1}`;
        return (
          <div
            key={round.id ?? index}
            role="group"
            aria-label={name}
            className="grid gap-3 border border-border p-3 sm:grid-cols-2"
          >
            {(
              [
                ["opensAt", "여는 날"],
                ["closesAt", "마감하는 날"],
              ] as const
            ).map(([key, label]) => {
              const date = new Date(round[key]);
              const day = kstDay(date);
              const time = kstTime(date);
              return (
                <TextField key={key} label={label}>
                  <div className="grid grid-cols-[1.4fr_1fr] gap-2">
                    <DatePicker
                      value={day}
                      onChange={(value) => moment(index, key, value, time)}
                      triggerProps={{ "aria-label": `${name} ${label}` }}
                    />
                    <TimePicker
                      value={time}
                      onChange={(value) => moment(index, key, day, value)}
                    />
                  </div>
                </TextField>
              );
            })}
            <div className="grid grid-cols-3 gap-2 sm:col-span-2">
              {(
                [
                  ["printsOn", "인쇄 시작", kstDay(new Date(round.closesAt))],
                  ["packsOn", "포장 시작", round.printsOn],
                  ["shipsOn", "보내는 날", round.packsOn],
                ] as const
              ).map(([key, label, min]) => (
                <TextField key={key} label={label}>
                  <DatePicker
                    value={round[key]}
                    min={min}
                    onChange={(value) =>
                      value && update(index, { [key]: value })
                    }
                    triggerProps={{ "aria-label": `${name} ${label}` }}
                  />
                </TextField>
              ))}
            </div>
            <TextField
              label="지금 단계"
              helperText="마감한 뒤 일이 날짜와 다르면 직접 고르세요."
            >
              <Select
                value={round.step ?? BY_DATE}
                onValueChange={(step) =>
                  update(index, {
                    step: step === BY_DATE ? null : (step as MakingStep),
                  })
                }
              >
                <SelectTrigger aria-label={`${name} 지금 단계`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={BY_DATE}>날짜대로</SelectItem>
                  {MAKING.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </TextField>
            <TextField label="진행표에 붙일 한 줄">
              <Input
                maxLength={120}
                placeholder="종이가 늦게 와서 인쇄를 이틀 미뤘어요."
                value={round.note ?? ""}
                onChange={(event) =>
                  update(index, { note: event.target.value })
                }
              />
            </TextField>
            <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
              {(
                [
                  ["customerLimit", "한 사람 최대", 99],
                  ["totalLimit", "전체 수량", 1_000_000],
                ] as const
              ).map(([key, label, max]) => (
                <TextField key={key} label={label}>
                  <Input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={max}
                    placeholder="제한 없음"
                    value={round[key] ?? ""}
                    onChange={(event) =>
                      update(index, {
                        [key]: event.target.value
                          ? Number(event.target.value)
                          : null,
                      })
                    }
                  />
                </TextField>
              ))}
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={`${name} 지우기`}
                onClick={() => onChange(rounds.filter((_, i) => i !== index))}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        );
      })}
    </section>
  );
}
