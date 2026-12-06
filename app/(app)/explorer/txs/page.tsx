import type { Metadata } from "next";
import TransactionsPage from "@/modules/explorer/transactions/page";

export const metadata: Metadata = { title: "Transactions" };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <TransactionsPage token={token} />;
}
