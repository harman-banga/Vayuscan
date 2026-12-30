"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { SYNC_CHANNEL_NAME } from "@/lib/corridor-sync";

export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "vayuscan_theme";

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  isDark: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

function isThemeMode(val: unknown): val is ThemeMode {
  return val === "light" || val === "dark";
}

function applyThemeToDocument(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.classList.toggle("dark", theme === "dark");
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let initial: ThemeMode = "light";
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (isThemeMode(saved)) {
        initial = saved;
      }
    } catch {
      // Ignore storage access errors
    }

    setThemeState(initial);
    applyThemeToDocument(initial);

    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channelRef.current = channel;
      channel.onmessage = (event) => {
        if (
          event.data?.type === "THEME_UPDATE" &&
          isThemeMode(event.data.theme)
        ) {
          setThemeState(event.data.theme);
          applyThemeToDocument(event.data.theme);
        }
      };
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY && isThemeMode(event.newValue)) {
        setThemeState(event.newValue);
        applyThemeToDocument(event.newValue);
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
      if (channelRef.current) {
        channelRef.current.close();
        channelRef.current = null;
      }
    };
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    applyThemeToDocument(next);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      if (channelRef.current) {
        try {
          channelRef.current.postMessage({
            type: "THEME_UPDATE",
            theme: next,
          });
        } catch {
          // Ignore closed channel
        }
      }
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === "dark",
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
