import type { Metadata } from "next";
import SwapPage from "@/modules/swap/page";

export const metadata: Metadata = { title: "Swap" };

export default async function Page({ searchParams }: { searchParams: Promise<{ from?: string; to?: string }> }) {
  const { from, to } = await searchParams;
  return <SwapPage from={from} to={to} />;
}
