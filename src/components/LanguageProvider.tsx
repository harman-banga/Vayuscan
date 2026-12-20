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
import {
  getUIStrings,
  LANG_STORAGE_KEY,
  LanguageMode,
  UIStrings,
} from "@/lib/i18n";

interface LanguageContextValue {
  mode: LanguageMode;
  setMode: (next: LanguageMode) => void;
  t: UIStrings;
}

const LanguageContext = createContext<LanguageContextValue>({
  mode: "default",
  setMode: () => {},
  t: getUIStrings("default"),
});

function isLanguageMode(val: unknown): val is LanguageMode {
  return val === "default" || val === "en" || val === "kn";
}

export function LanguageProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mode, setModeState] = useState<LanguageMode>("default");
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (isLanguageMode(saved)) {
        setModeState(saved);
      }
    } catch {
      // Ignore storage access errors
    }

    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channelRef.current = channel;
      channel.onmessage = (event) => {
        if (
          event.data?.type === "LANG_UPDATE" &&
          isLanguageMode(event.data.lang)
        ) {
          setModeState(event.data.lang);
        }
      };
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === LANG_STORAGE_KEY && isLanguageMode(event.newValue)) {
        setModeState(event.newValue);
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

  const setMode = useCallback((next: LanguageMode) => {
    setModeState(next);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      if (channelRef.current) {
        try {
          channelRef.current.postMessage({ type: "LANG_UPDATE", lang: next });
        } catch {
          // Ignore closed channel
        }
      }
    }
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        mode,
        setMode,
        t: getUIStrings(mode),
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
