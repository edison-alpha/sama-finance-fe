import { useEffect, useMemo } from "react";
import { env } from "@/lib/env";
import { useFetchListAsset } from "@/modules/assets/hooks/useFetchListAsset";
import { setTokenLabels } from "@/modules/swap/utils/quote";
import type { Stock } from "../types/market";
import { STOCKS } from "../utils/stocks";

/** True when screens read the API; mock mode (or no API url) serves the fixtures instead. */
export const isLive = !env.mock && env.apiUrl !== "";

/** Every stock the app lists. Live mode has no price history yet, so `spark` is empty and the chart is simply absent. */
export function useStocks() {
  const q = useFetchListAsset(isLive);
  const live = useMemo<Stock[]>(() => (q.data?.assets ?? []).filter((a) => a.kind === "stock").map((a) => ({ ...a, spark: [] })), [q.data]);
  useEffect(() => {
    if (q.data) setTokenLabels(q.data.assets.map((a) => [a.symbol, a.label]));
  }, [q.data]);
  return { stocks: isLive ? live : STOCKS, isLive, isLoading: isLive && q.isPending, error: isLive ? q.error : null, refetch: q.refetch };
}
