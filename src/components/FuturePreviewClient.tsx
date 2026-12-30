"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Layers,
  Radio,
  RotateCcw,
  Sparkles,
  Train,
} from "lucide-react";
import { FutureHexMapWrapper } from "@/components/FutureHexMapWrapper";
import { JambooSavariBackdrop } from "@/components/JambooSavariBackdrop";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useTheme } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { VayuScanLogo } from "@/components/VayuScanLogo";
import { buildHexZones, FutureScenario } from "@/lib/future-hex-data";

export function FuturePreviewClient() {
  const { mode, t } = useLanguage();
  const { isDark } = useTheme();
  const isKn = mode === "kn";
  const [scenario, setScenario] = useState<FutureScenario>("normal");

  const hexZones = useMemo(() => buildHexZones(scenario), [scenario]);

  const summary = useMemo(() => {
    const totalDevices = hexZones.reduce((sum, h) => sum + h.activeDevices, 0);
    const peakDensity = hexZones.reduce(
      (max, h) => (h.density > max ? h.density : max),
      0
    );
    const elevatedCount = hexZones.filter((h) => h.status !== "safe").length;
    return { totalDevices, peakDensity, elevatedCount };
  }, [hexZones]);

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#F3EFEA] px-4 py-4 sm:px-6 sm:py-5 dark:bg-[#140E0B]">
      {/* Subtle 7% Opacity Jamboo Savari Royal Elephant + Mysore Palace Watermark */}
      <JambooSavariBackdrop
        variant={isDark ? "dark" : "light"}
        opacity={isDark ? 0.08 : 0.07}
        className="fixed inset-x-0 bottom-0 z-0 h-[58vh]"
      />

      <div className="relative z-10 mx-auto flex max-w-[1560px] flex-col gap-4">
        {/* Top Bar */}
        <header className="rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5]/95 px-5 py-4 shadow-sm backdrop-blur-sm dark:border-[#3E2E24] dark:bg-[#1F1713]/95">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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
                  <span className="inline-flex items-center gap-1.5 rounded-md border-[1.5px] border-[#92400E] bg-[#B45309] px-3 py-1 font-mono text-xs font-bold tracking-wide text-[#FAF8F5] shadow-sm dark:border-[#F59E0B]/60 dark:bg-[#D97706]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{t.futurePhasePill}</span>
                  </span>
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

            <div className="flex flex-wrap items-center gap-2.5">
              <LanguageSwitcher variant="light" />
              <ThemeToggle />
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-[#7C2D12] bg-[#FAF8F5] px-4 py-2 text-sm font-bold text-[#7C2D12] shadow-sm transition hover:bg-[#7C2D12] hover:text-[#FAF8F5] dark:border-[#C2410C] dark:bg-[#2A1F19] dark:text-[#FAF8F5] dark:hover:bg-[#C2410C]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{t.futureBackToDashboard}</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Intro Banner */}
        <section className="rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5]/95 px-6 py-5 shadow-sm backdrop-blur-sm dark:border-[#3E2E24] dark:bg-[#1F1713]/95">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <h2
                className={`font-serif text-xl font-bold tracking-tight text-[#1C1917] dark:text-[#FAF8F5] sm:text-2xl ${
                  isKn ? "leading-relaxed" : ""
                }`}
              >
                {t.futureIntroTitle}
              </h2>
              <p
                className={`mt-1.5 text-sm text-[#57534E] dark:text-[#C8BEB3] ${
                  isKn ? "leading-relaxed" : "leading-relaxed"
                }`}
              >
                {t.futureIntroDesc}
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-3 gap-2.5">
              <div className="rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0]/60 px-3.5 py-2.5 text-center dark:border-[#3E2E24] dark:bg-[#2A1F19]">
                <div className="font-mono text-lg font-bold text-[#7C2D12] dark:text-[#F59E0B]">
                  {hexZones.length}
                </div>
                <div className="text-[11px] font-semibold text-[#57534E] dark:text-[#C8BEB3]">
                  {t.futureSummaryHexes}
                </div>
              </div>
              <div className="rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0]/60 px-3.5 py-2.5 text-center dark:border-[#3E2E24] dark:bg-[#2A1F19]">
                <div className="font-mono text-lg font-bold text-[#1C1917] dark:text-[#FAF8F5]">
                  {summary.totalDevices.toLocaleString("en-IN")}
                </div>
                <div className="text-[11px] font-semibold text-[#57534E] dark:text-[#C8BEB3]">
                  {t.futureSummaryDevices}
                </div>
              </div>
              <div className="rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0]/60 px-3.5 py-2.5 text-center dark:border-[#3E2E24] dark:bg-[#2A1F19]">
                <div
                  className={`font-mono text-lg font-bold ${
                    summary.peakDensity > 5
                      ? "text-[#7C2D12] dark:text-[#EF4444]"
                      : summary.peakDensity >= 3
                      ? "text-[#B45309] dark:text-[#F59E0B]"
                      : "text-[#4D7C5B] dark:text-[#65A30D]"
                  }`}
                >
                  {summary.peakDensity.toFixed(1)} p/m²
                </div>
                <div className="text-[11px] font-semibold text-[#57534E] dark:text-[#C8BEB3]">
                  {t.futureSummaryPeak}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Simple Demo Controls Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-[#C9BFB2] border-l-4 border-l-[#B45309] bg-[#E6DDD0] px-5 py-3 shadow-sm dark:border-[#3E2E24] dark:border-l-[#F59E0B] dark:bg-[#1F1713]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="mr-1 rounded bg-[#B45309] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FAF8F5] dark:bg-[#D97706]">
              {t.futureControlsLabel}
            </span>

            <button
              type="button"
              onClick={() => setScenario("chamaraja-surge")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition active:scale-[0.99] ${
                scenario === "chamaraja-surge"
                  ? "bg-[#7C2D12] text-[#FAF8F5] ring-2 ring-[#B45309] ring-offset-2 ring-offset-[#E6DDD0] shadow-sm dark:bg-[#C2410C] dark:ring-[#F59E0B] dark:ring-offset-[#1F1713]"
                  : "bg-[#7C2D12] text-[#FAF8F5] hover:bg-[#5C200C] shadow-sm dark:bg-[#C2410C] dark:hover:bg-[#9A3412]"
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
              <span>{t.futureBtnChamarajaSurge}</span>
            </button>

            <button
              type="button"
              onClick={() => setScenario("railway-rush")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition active:scale-[0.99] ${
                scenario === "railway-rush"
                  ? "bg-[#B45309] text-[#FAF8F5] ring-2 ring-[#7C2D12] ring-offset-2 ring-offset-[#E6DDD0] shadow-sm dark:bg-[#D97706] dark:ring-[#FAF8F5]/50 dark:ring-offset-[#1F1713]"
                  : "bg-[#B45309] text-[#FAF8F5] hover:bg-[#92400E] shadow-sm dark:bg-[#D97706] dark:hover:bg-[#B45309]"
              }`}
            >
              <Train className="h-4 w-4" />
              <span>{t.futureBtnRailwayRush}</span>
            </button>

            <button
              type="button"
              onClick={() => setScenario("normal")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition active:scale-[0.99] ${
                scenario === "normal"
                  ? "bg-[#4D7C5B] text-[#FAF8F5] ring-2 ring-[#1C1917]/30 ring-offset-2 ring-offset-[#E6DDD0] shadow-sm dark:bg-[#65A30D] dark:text-[#140E0B] dark:ring-[#FAF8F5]/40 dark:ring-offset-[#1F1713]"
                  : "bg-[#292524] text-[#FAF8F5] hover:bg-[#1C1917] shadow-sm dark:border dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:hover:bg-[#33261E]"
              }`}
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.futureBtnReset}</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-2 rounded-md border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] px-3 py-1.5 font-mono text-xs font-bold text-[#B45309] dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:text-[#F59E0B]">
            <Radio className="h-3.5 w-3.5 text-[#B45309] dark:text-[#F59E0B]" />
            <span>{t.futureTelecomBadge}</span>
          </div>
        </div>

        {/* Interactive Leaflet + OpenStreetMap Hexagonal Grid Map */}
        <FutureHexMapWrapper hexZones={hexZones} />

        {/* Compact Roadmap Card (3 Phases) */}
        <section className="rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5]/95 p-5 shadow-sm backdrop-blur-sm dark:border-[#3E2E24] dark:bg-[#1F1713]/95">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Layers className="h-5 w-5 text-[#7C2D12] dark:text-[#F59E0B]" />
              <div className={isKn ? "leading-relaxed" : ""}>
                <h2 className="font-serif text-lg font-bold tracking-tight text-[#1C1917] dark:text-[#FAF8F5]">
                  {t.futureRoadmapTitle}
                </h2>
                <p className="text-xs text-[#57534E] dark:text-[#C8BEB3]">
                  {t.futureRoadmapSubtitle}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Phase 1 */}
            <div className="flex flex-col justify-between rounded-xl border-[1.5px] border-[#4D7C5B]/60 bg-[#4D7C5B]/10 p-4 dark:border-[#65A30D]/60 dark:bg-[#65A30D]/12">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-serif text-sm font-bold text-[#1C1917] dark:text-[#FAF8F5]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4D7C5B] dark:text-[#65A30D]" />
                    <span>{t.futurePhase1Title}</span>
                  </span>
                  <span className="shrink-0 rounded bg-[#4D7C5B] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FAF8F5] dark:bg-[#65A30D] dark:text-[#140E0B]">
                    {t.futurePhase1Tag}
                  </span>
                </div>
                <p
                  className={`text-xs text-[#57534E] dark:text-[#C8BEB3] ${
                    isKn ? "leading-relaxed" : "leading-relaxed"
                  }`}
                >
                  {t.futurePhase1Desc}
                </p>
              </div>
            </div>

            {/* Phase 2 */}
            <div className="flex flex-col justify-between rounded-xl border-[1.5px] border-[#B45309] bg-[#B45309]/10 p-4 dark:border-[#F59E0B]/70 dark:bg-[#D97706]/15">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-serif text-sm font-bold text-[#1C1917] dark:text-[#FAF8F5]">
                    <Radio className="h-4 w-4 shrink-0 text-[#B45309] dark:text-[#F59E0B]" />
                    <span>{t.futurePhase2Title}</span>
                  </span>
                  <span className="shrink-0 rounded bg-[#B45309] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FAF8F5] dark:bg-[#D97706]">
                    {t.futurePhase2Tag}
                  </span>
                </div>
                <p
                  className={`text-xs text-[#57534E] dark:text-[#C8BEB3] ${
                    isKn ? "leading-relaxed" : "leading-relaxed"
                  }`}
                >
                  {t.futurePhase2Desc}
                </p>
              </div>
            </div>

            {/* Phase 3 */}
            <div className="flex flex-col justify-between rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0]/55 p-4 dark:border-[#3E2E24] dark:bg-[#2A1F19]">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-serif text-sm font-bold text-[#1C1917] dark:text-[#FAF8F5]">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#7C2D12] dark:text-[#F59E0B]" />
                    <span>{t.futurePhase3Title}</span>
                  </span>
                  <span className="shrink-0 rounded border border-[#C9BFB2] bg-[#FAF8F5] px-2 py-0.5 font-mono text-[10px] font-bold text-[#57534E] dark:border-[#3E2E24] dark:bg-[#140E0B] dark:text-[#C8BEB3]">
                    {t.futurePhase3Tag}
                  </span>
                </div>
                <p
                  className={`text-xs text-[#57534E] dark:text-[#C8BEB3] ${
                    isKn ? "leading-relaxed" : "leading-relaxed"
                  }`}
                >
                  {t.futurePhase3Desc}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
