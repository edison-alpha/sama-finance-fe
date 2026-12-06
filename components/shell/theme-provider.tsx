"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { DEFAULT_THEME, THEME_KEY, applyTheme, isDark, type Theme } from "@/lib/theme/theme";

type ThemeState = { theme: Theme; dark: boolean; setTheme: (t: Theme) => void; toggle: () => void };
const ThemeContext = createContext<ThemeState | null>(null);

function readStored(): Theme {
  if (typeof window === "undefined") return DEFAULT_THEME;
  const v = window.localStorage.getItem(THEME_KEY);
  return v === "light" || v === "dark" || v === "system" ? v : DEFAULT_THEME;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readStored);
  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    window.localStorage.setItem(THEME_KEY, t);
    applyTheme(t);
  }, []);
  const dark = typeof window === "undefined" ? theme !== "light" : isDark(theme);
  const toggle = useCallback(() => setTheme(isDark(theme) ? "light" : "dark"), [setTheme, theme]);
  const value = useMemo(() => ({ theme, dark, setTheme, toggle }), [theme, dark, setTheme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeState {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
