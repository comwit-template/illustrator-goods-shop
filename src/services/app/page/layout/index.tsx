import { connection } from "next/server";
import { sampleShop } from "@/lib/shop-mode";
import { user } from "@/services/app/state/source";
import { AppLayoutClient } from "./client";

/**
 * Await basic user data below the parent App Router Suspense(fallback=null).
 * Read the installed shop authentication session through getMe (the sample shop returns its sample visitor).
 * Load separate member/business tables lazily through separate queries, without awaiting them here.
 */
export async function AppLayout({ children }: { children: React.ReactNode }) {
  // The live shop reads the session here, so its pages render per request. The sample shop reads nothing:
  // without this its schedule would be prerendered and stay on the day of the build.
  if (sampleShop) await connection();
  const initialUser = await user.getMe();
  return (
    <AppLayoutClient initialUser={initialUser}>{children}</AppLayoutClient>
  );
}
