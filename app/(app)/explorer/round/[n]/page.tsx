import type { Metadata } from "next";
import RoundPage from "@/modules/explorer/round/page";

export const metadata: Metadata = { title: "Round" };

export default async function Page({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  return <RoundPage n={Number(n)} />;
}
