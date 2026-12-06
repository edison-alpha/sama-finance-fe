import type { Metadata } from "next";
import StockPage from "@/modules/market/detail/page";

export const metadata: Metadata = { title: "Stock" };

export default async function Page({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  return <StockPage symbol={symbol} />;
}
