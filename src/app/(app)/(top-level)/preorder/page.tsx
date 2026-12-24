import type { Metadata } from "next";
import { storefrontText } from "@/lib/ui-text";
import Preorder from "@/services/app/page/preorder";

export const metadata: Metadata = {
  title: storefrontText.pages.preorder,
  description:
    "주문 모집, 인쇄, 포장, 발송. 지금 어디까지 왔는지 볼 수 있어요.",
};

export default function Page() {
  return <Preorder />;
}
