"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Ambulance,
  Cctv,
  ExternalLink,
  Layers,
  MapPin,
  Monitor,
  Radio,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/components/LanguageProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { VayuScanLogo } from "@/components/VayuScanLogo";
import { computeOverallStatus, formatTimeIST } from "@/lib/corridor-data";
import { CorridorState } from "@/types/corridor";

export type DashboardTab = "map" | "wall" | "zones" | "board";

interface CommandHeaderProps {
  state: CorridorState;
  isSynced: boolean;
  activeTab: DashboardTab;
  liveCameraCount?: number;
  onTabChange: (tab: DashboardTab) => void;
  onSimulateSurge: () => void;
  onTriggerAmbulance: () => void;
  onResetAll: () => void;
}

export function CommandHeader({
  state,
  isSynced,
  activeTab,
  liveCameraCount = 0,
  onTabChange,
  onSimulateSurge,
  onTriggerAmbulance,
  onResetAll,
}: CommandHeaderProps) {
  const [clock, setClock] = useState<string>("--:--:--");
  const { mode, t } = useLanguage();
  const isKn = mode === "kn";

  useEffect(() => {
    setClock(formatTimeIST());
    const id = setInterval(() => {
      setClock(formatTimeIST());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const overall = computeOverallStatus(state);

  const statusMeta =
    overall === "critical"
      ? {
          label: t.statusCritical,
          pill: "bg-[#B91C1C] text-[#FAF8F5] shadow-sm",
          icon: ShieldAlert,
        }
      : overall === "caution"
      ? {
          label: t.statusCaution,
          pill: "bg-[#B45309] text-[#FAF8F5] shadow-sm",
          icon: AlertTriangle,
        }
      : {
          label: t.statusSafe,
          pill: "bg-[#15803D] text-[#FAF8F5] shadow-sm dark:bg-[#65A30D] dark:text-[#140E0B]",
          icon: ShieldCheck,
        };

  const StatusIcon = statusMeta.icon;

  return (
    <div className="space-y-3">
      {/* Top Header Bar */}
      <header className="rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5]/95 px-5 py-4 shadow-sm backdrop-blur-sm dark:border-[#3E2E24] dark:bg-[#1F1713]/95">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Unique VayuScan Logo, Lora Serif Title & Solid Status Badge */}
          <div className="flex flex-wrap items-center gap-3.5">
            <VayuScanLogo />

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1
                  className={`font-serif text-2xl font-bold tracking-tight text-[#7C2D12] dark:text-[#F59E0B] ${
                    isKn ? "leading-relaxed" : ""
                  }`}
                >
                  {t.brandTitle}
                </h1>
                <span className="inline-flex items-center rounded-md bg-[#E6DDD0] px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[#1C1917] dark:border dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:text-[#FAF8F5]">
                  IST {clock}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-bold tracking-wide ${statusMeta.pill}`}
                >
                  <StatusIcon className="h-3.5 w-3.5" />
                  <span>{statusMeta.label}</span>
                </span>
                <LanguageSwitcher variant="light" />
                <ThemeToggle />
              </div>
              <p
                className={`mt-0.5 text-sm text-[#57534E] dark:text-[#C8BEB3] ${
                  isKn ? "leading-relaxed" : ""
                }`}
              >
                <span className="font-serif font-medium text-[#1C1917] dark:text-[#FAF8F5]">
                  {t.brandSubtitle}
                </span>
                <span className="mx-2 text-[#C9BFB2] dark:text-[#3E2E24]">·</span>
                <span className="font-mono text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                  {t.corridorStats}
                </span>
              </p>
            </div>
          </div>

          {/* Center/Right: Clean 4-Tab Navigation Bar */}
          <nav
            aria-label="Dashboard views"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0]/70 p-1.5 dark:border-[#3E2E24] dark:bg-[#140E0B]/85"
          >
            <button
              type="button"
              onClick={() => onTabChange("map")}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                activeTab === "map"
                  ? "bg-[#7C2D12] text-[#FAF8F5] shadow-sm dark:bg-[#C2410C]"
                  : "text-[#1C1917] hover:bg-[#FAF8F5] dark:text-[#C8BEB3] dark:hover:bg-[#1F1713] dark:hover:text-[#FAF8F5]"
              }`}
            >
              <MapPin className="h-4 w-4" />
              <span>{t.tabMap}</span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange("wall")}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                activeTab === "wall"
                  ? "bg-[#7C2D12] text-[#FAF8F5] shadow-sm dark:bg-[#C2410C]"
                  : "text-[#1C1917] hover:bg-[#FAF8F5] dark:text-[#C8BEB3] dark:hover:bg-[#1F1713] dark:hover:text-[#FAF8F5]"
              }`}
            >
              <Cctv className="h-4 w-4" />
              <span>{t.tabWall}</span>
              {liveCameraCount > 0 && (
                <span className="rounded bg-[#047857] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#FAF8F5] dark:bg-[#65A30D] dark:text-[#140E0B]">
                  {liveCameraCount} {t.tabLiveBadge}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onTabChange("zones")}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                activeTab === "zones"
                  ? "bg-[#7C2D12] text-[#FAF8F5] shadow-sm dark:bg-[#C2410C]"
                  : "text-[#1C1917] hover:bg-[#FAF8F5] dark:text-[#C8BEB3] dark:hover:bg-[#1F1713] dark:hover:text-[#FAF8F5]"
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>{t.tabZones}</span>
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onTabChange("board")}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  activeTab === "board"
                    ? "bg-[#7C2D12] text-[#FAF8F5] shadow-sm dark:bg-[#C2410C]"
                    : "text-[#1C1917] hover:bg-[#FAF8F5] dark:text-[#C8BEB3] dark:hover:bg-[#1F1713] dark:hover:text-[#FAF8F5]"
                }`}
              >
                <Monitor className="h-4 w-4" />
                <span>{t.tabBoard}</span>
              </button>
              <Link
                href="/board"
                target="_blank"
                rel="noopener noreferrer"
                title={t.openBoardTitle}
                className="inline-flex items-center justify-center rounded-lg bg-[#D97706] p-2 text-[#FAF8F5] shadow-sm transition hover:bg-[#B45309]"
              >
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </nav>
        </div>
      </header>

      {/* Warm Sandstone / Terracotta Command Controls Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-[#C9BFB2] border-l-4 border-l-[#7C2D12] bg-[#E6DDD0] px-5 py-3 shadow-sm dark:border-[#3E2E24] dark:border-l-[#C2410C] dark:bg-[#1F1713]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="mr-1 rounded bg-[#7C2D12] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FAF8F5] dark:bg-[#C2410C]">
            {t.controlsLabel}
          </span>

          <button
            type="button"
            onClick={onSimulateSurge}
            className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-semibold text-[#FAF8F5] shadow-sm transition hover:bg-[#991B1B] active:scale-[0.99]"
          >
            <AlertTriangle className="h-4 w-4" />
            <span>{t.btnSurge}</span>
          </button>

          <button
            type="button"
            onClick={onTriggerAmbulance}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-[#FAF8F5] shadow-sm transition active:scale-[0.99] ${
              state.ambulance.active
                ? "bg-[#065F46] ring-2 ring-[#D97706] ring-offset-2 ring-offset-[#E6DDD0] dark:ring-offset-[#1F1713]"
                : "bg-[#047857] hover:bg-[#065F46]"
            }`}
          >
            <Ambulance className="h-4 w-4" />
            <span>{t.btnAmbulance}</span>
          </button>

          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-2 rounded-lg bg-[#292524] px-4 py-2 text-sm font-semibold text-[#FAF8F5] shadow-sm transition hover:bg-[#1C1917] active:scale-[0.99] dark:border dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:hover:bg-[#33261E]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t.btnReset}</span>
          </button>
        </div>

        <div className="inline-flex items-center gap-2 rounded-md border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1C1917] dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:text-[#FAF8F5]">
          <Radio className="h-3.5 w-3.5 text-[#15803D] dark:text-[#65A30D]" />
          <span>{isSynced ? t.syncActive : t.syncConnecting}</span>
        </div>
      </div>
    </div>
  );
}
