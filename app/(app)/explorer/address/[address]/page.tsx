import type { Metadata } from "next";
import AddressPage from "@/modules/explorer/address/page";

export const metadata: Metadata = { title: "Wallet" };

export default async function Page({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  return <AddressPage address={address} />;
}
