"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      title={
        isDark
          ? "Switch to Light Mode (Daylight Stone)"
          : "Switch to Dark Mode (Royal Mysuru Espresso)"
      }
      className="inline-flex items-center gap-1.5 rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0] px-2.5 py-1 text-xs font-bold text-[#1C1917] transition hover:bg-[#FAF8F5] dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:text-[#FAF8F5] dark:hover:border-[#D97706] dark:hover:bg-[#33261E]"
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[#F59E0B]" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[#7C2D12]" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
}
