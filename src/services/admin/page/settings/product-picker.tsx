"use client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/lib/components/ui/select";
import type { ProductView } from "@/lib/commerce";

/** 상품 하나를 고른다. */
export function ProductPicker({
  label,
  products,
  value,
  onChange,
}: {
  label: string;
  products: Pick<ProductView, "id" | "name">[];
  value: string;
  onChange(id: string): void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="min-w-44">
        <SelectValue placeholder="상품 고르기" />
      </SelectTrigger>
      <SelectContent>
        {products.map(({ id, name }) => (
          <SelectItem key={id} value={id}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
