import type { Metadata } from "next";
import { storefrontText } from "@/lib/ui-text";
import Works from "@/services/app/page/works";

export const metadata: Metadata = { title: storefrontText.pages.works };

export default function Page() {
  return <Works />;
}
