import type { Metadata } from "next";
import About from "@/services/app/page/about";
import { storefrontText } from "@/lib/ui-text";

export const metadata: Metadata = { title: storefrontText.pages.about };
export default function Page() {
  return <About />;
}
