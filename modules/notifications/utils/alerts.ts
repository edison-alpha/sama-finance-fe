"use client";

import { useSyncExternalStore } from "react";
import { env } from "@/lib/env";
import { useSettings } from "@/modules/settings/utils/settings";
import { MOCK_ALERTS, type Alert } from "../constants/alerts";

/** Whether the person cleared the list this visit. Shared by the bell menu and the Notifications page. */
let cleared = false;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function clearAlerts(): void {
  cleared = true;
  listeners.forEach((fn) => fn());
}

/** Alerts to show: fixtures in mock mode (live mode streams `GET /v1/notifications`), filtered by the notification settings. */
export function useAlerts(): Alert[] {
  const settings = useSettings();
  const isCleared = useSyncExternalStore(subscribe, () => cleared, () => false);
  return isCleared || !env.mock ? [] : MOCK_ALERTS.filter((a) => !a.kind || settings[a.kind]);
}

export const alertAge = (minutes: number): string => (minutes < 60 ? `${minutes} min` : `${Math.round(minutes / 60)} h`);
