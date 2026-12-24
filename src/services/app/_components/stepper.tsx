"use client";
import { MinusIcon, PlusIcon } from "@comwit/ui/icons";
import { Button } from "@/lib/components/ui/button";

/** 수량 고르기. `max` 는 재고와 예약 한도 가운데 작은 쪽이다. */
export function Stepper({
  label,
  value,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  disabled?: boolean;
  onChange(value: number): void;
}) {
  return (
    <div className="sh-quantity" role="group" aria-label={label}>
      <span>수량</span>
      <Button
        variant="ghost"
        size="icon"
        aria-label="하나 줄이기"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon />
      </Button>
      <output aria-live="polite">{value}</output>
      <Button
        variant="ghost"
        size="icon"
        aria-label="하나 늘리기"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon />
      </Button>
    </div>
  );
}
