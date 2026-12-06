"use client";

import { TransferForm } from "@/modules/transfer/components/transfer-form";

/** The `/send` screen: any held asset to any Solana address. */
export default function SendPage() {
  return <TransferForm mode="send" />;
}
