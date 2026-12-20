"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ExternalLink, Monitor, RadioTower } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  getAgencyLabel,
  getDispatchMessage,
  getDispatchZoneLabel,
} from "@/lib/i18n";
import { AgencyType, CorridorState, DispatchEntry } from "@/types/corridor";

interface DispatchLogProps {
  state: CorridorState;
}

const AGENCY_BADGES: Record<AgencyType, string> = {
  "Mysuru Police": "border-[#7C2D12]/30 bg-[#7C2D12]/10 text-[#7C2D12]",
  MCC: "border-[#B45309]/30 bg-[#B45309]/10 text-[#B45309]",
  "108 Ambulance": "border-[#047857]/35 bg-[#047857]/10 text-[#047857]",
  "Fire Services": "border-[#B91C1C]/30 bg-[#B91C1C]/10 text-[#B91C1C]",
};

function getRowAccent(severity: DispatchEntry["severity"]) {
  if (severity === "critical") {
    return "border-l-4 border-l-[#B91C1C] bg-[#B91C1C]/[0.05]";
  }
  if (severity === "corridor") {
    return "border-l-4 border-l-[#047857] bg-[#047857]/[0.06]";
  }
  if (severity === "warning") {
    return "border-l-4 border-l-[#B45309] bg-[#B45309]/[0.05]";
  }
  return "border-l-4 border-l-[#D6CFC4] bg-[#F3EFEA]/70";
}

export function DispatchLog({ state }: DispatchLogProps) {
  const [filter, setFilter] = useState<AgencyType | "All">("All");
  const { mode, t } = useLanguage();
  const isKn = mode === "kn";

  const entries =
    filter === "All"
      ? state.dispatchLogs
      : state.dispatchLogs.filter((item) => item.agency === filter);

  return (
    <section className="flex h-full flex-col rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5]/95 p-6 shadow-sm backdrop-blur-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <RadioTower className="h-5 w-5 text-[#15803D]" />
          <div className={isKn ? "leading-relaxed" : ""}>
            <h2 className="font-serif text-lg font-bold tracking-tight text-[#1C1917]">
              {t.dispatchTitle}
            </h2>
            <p className="text-xs text-[#57534E]">{t.dispatchSubtitle}</p>
          </div>
        </div>

        <Link
          href="/board"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C2D12] px-3 py-1.5 text-xs font-bold text-[#FAF8F5] shadow-sm transition hover:bg-[#5C200C]"
        >
          <Monitor className="h-3.5 w-3.5" />
          <span>{t.openLedBoardBtn}</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>

      {/* Agency Filter Pills */}
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {(
          ["All", "Mysuru Police", "MCC", "108 Ambulance", "Fire Services"] as const
        ).map((agency) => (
          <button
            key={agency}
            type="button"
            onClick={() => setFilter(agency)}
            className={`rounded-md border-[1.5px] px-3 py-1 text-xs font-semibold transition ${
              filter === agency
                ? "border-[#7C2D12] bg-[#7C2D12] text-[#FAF8F5]"
                : "border-[#C9BFB2] bg-[#E6DDD0]/60 text-[#1C1917] hover:bg-[#E6DDD0]"
            }`}
          >
            {agency === "All" ? t.filterAll : getAgencyLabel(agency, mode)}
          </button>
        ))}
      </div>

      {/* Dispatch Entries */}
      <div className="flex-1 max-h-[540px] space-y-2.5 overflow-y-auto pr-1 custom-scrollbar">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={`rounded-xl border-[1.5px] border-[#C9BFB2] px-4 py-3 text-xs ${getRowAccent(
              entry.severity
            )}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                    AGENCY_BADGES[entry.agency]
                  }`}
                >
                  {getAgencyLabel(entry.agency, mode)}
                </span>
                <span className="truncate font-semibold text-[#1C1917]">
                  {getDispatchZoneLabel(entry.zone, mode)}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#57534E]">
                {entry.timestamp}
              </span>
            </div>
            <p
              className={`mt-1.5 text-[#57534E] ${
                isKn ? "leading-relaxed" : "leading-relaxed"
              }`}
            >
              {getDispatchMessage(entry, mode)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
