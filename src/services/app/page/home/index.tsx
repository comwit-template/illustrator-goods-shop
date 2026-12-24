"use client";
import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { shopInfo } from "@/lib/shop-info";
import { HomeContent } from "./content";
export default function Home() {
  return (
    <AppScreen>
      <Suspense
        fallback={
          <div className="sh-night" data-empty role="status">
            <div className="sh-masthead" aria-hidden="true">
              <h1>{shopInfo.name}</h1>
            </div>
            <span className="sr-only">상품을 불러오는 중…</span>
          </div>
        }
      >
        <HomeContent />
      </Suspense>
    </AppScreen>
  );
}
