"use client";
import { useState } from "react";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
import { longDay, type Parcel, type ShipmentInput } from "@/lib/commerce";
export function ShipmentForm({
  orderId,
  parcels,
  busy,
  onShip,
}: {
  orderId: string;
  /** 아직 보내지 않은 상자. 나눠 받는 주문은 앞의 상자부터 보낸다. */
  parcels: Parcel<{ id: string; name: string; quantity: number }>[];
  busy: boolean;
  onShip(input: ShipmentInput): void;
}) {
  const [index, setIndex] = useState(0);
  const parcel = parcels[Math.min(index, parcels.length - 1)];
  const [carrier, setCarrier] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onShip({
          orderId,
          itemIds: parcel.items.map((item) => item.id),
          carrier,
          trackingNumber,
        });
      }}
    >
      <h3 className="text-title-md">송장</h3>
      {parcels.length > 1 && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="보낼 상자"
        >
          {parcels.map(({ shipsOn }, i) => (
            <Button
              key={shipsOn ?? "ready"}
              type="button"
              size="sm"
              variant={parcels[i] === parcel ? "default" : "outline"}
              aria-pressed={parcels[i] === parcel}
              onClick={() => setIndex(i)}
            >
              {shipsOn ? longDay(shipsOn) : "바로 보내는 상품"}
            </Button>
          ))}
        </div>
      )}
      <p className="text-body-sm text-soft-foreground">
        {parcel.items
          .map((item) => `${item.name} ${item.quantity}개`)
          .join(", ")}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="택배사" required>
          <Input
            value={carrier}
            onChange={(e) => setCarrier(e.target.value)}
            required
          />
        </TextField>
        <TextField label="송장 번호" required>
          <Input
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            minLength={4}
            required
          />
        </TextField>
      </div>
      <Button type="submit" disabled={busy}>
        발송
      </Button>
    </form>
  );
}
