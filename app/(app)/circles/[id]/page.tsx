import type { Metadata } from "next";
import CirclePage from "@/modules/circles/detail/page";

export const metadata: Metadata = { title: "Circle" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CirclePage id={id} />;
}
