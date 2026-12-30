"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageMode } from "@/lib/i18n";

interface LanguageSwitcherProps {
  variant?: "light" | "board";
}

const OPTIONS: { id: LanguageMode; label: string }[] = [
  { id: "default", label: "Default" },
  { id: "en", label: "EN" },
  { id: "kn", label: "ಕನ್ನಡ" },
];

export function LanguageSwitcher({
  variant = "light",
}: LanguageSwitcherProps) {
  const { mode, setMode } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language mode switcher"
      className={`inline-flex items-center gap-0.5 rounded-lg border-[1.5px] p-0.5 text-xs font-bold ${
        variant === "board"
          ? "border-[#6B5B4D] bg-[#1B1512]"
          : "border-[#C9BFB2] bg-[#E6DDD0] dark:border-[#3E2E24] dark:bg-[#2A1F19]"
      }`}
    >
      {OPTIONS.map((opt) => {
        const active = mode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setMode(opt.id)}
            className={`rounded-md px-2.5 py-1 transition ${
              active
                ? variant === "board"
                  ? "bg-[#B45309] text-[#FAF8F5] shadow-sm"
                  : "bg-[#7C2D12] text-[#FAF8F5] shadow-sm dark:bg-[#C2410C]"
                : variant === "board"
                ? "text-[#E7E5E4] hover:bg-[#2F251F]"
                : "text-[#1C1917] hover:bg-[#FAF8F5] dark:text-[#C8BEB3] dark:hover:bg-[#1F1713] dark:hover:text-[#FAF8F5]"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
