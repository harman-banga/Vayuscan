"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Ambulance,
  ArrowLeft,
  CheckCircle2,
  Cross,
  Droplets,
  ExternalLink,
  Maximize2,
  Minimize2,
  Radio,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import { JambooSavariBackdrop } from "@/components/JambooSavariBackdrop";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { VayuScanLogo } from "@/components/VayuScanLogo";
import { useCorridorState } from "@/hooks/useCorridorState";
import { CARD_ZONE_IDS, formatTimeIST } from "@/lib/corridor-data";
import { getZoneName } from "@/lib/i18n";
import { CardZoneId } from "@/types/corridor";

interface LedNoticeBoardProps {
  embedded?: boolean;
}

export function LedNoticeBoard({ embedded = false }: LedNoticeBoardProps) {
  const { state, isSynced, setSelectedBoardZone } = useCorridorState();
  const { mode, t } = useLanguage();
  const isDefault = mode === "default";
  const isEn = mode === "en";
  const isKn = mode === "kn";
  const [clock, setClock] = useState("--:--:--");
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setClock(formatTimeIST());
    const id = setInterval(() => setClock(formatTimeIST()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in embedded contexts
    }
  };

  const activeZoneId: CardZoneId = state.selectedBoardZone || "chamaraja-circle";
  const zone = state.zones[activeZoneId];
  const ambulanceActive = state.ambulance.active;

  const theme =
    zone.status === "critical"
      ? {
          badge: "bg-[#B91C1C] text-[#FAF8F5]",
          arrowBox: "border-[#EF4444] bg-[#B91C1C]/25 text-[#FCA5A5]",
          headline: "text-[#F87171]",
          alertBar: "border-[#EF4444]/65 bg-[#B91C1C]/25 text-[#FAF8F5]",
        }
      : zone.status === "caution"
      ? {
          badge: "bg-[#B45309] text-[#FAF8F5]",
          arrowBox: "border-[#F59E0B] bg-[#B45309]/25 text-[#FCD34D]",
          headline: "text-[#FBBF24]",
          alertBar: "border-[#F59E0B]/65 bg-[#B45309]/25 text-[#FAF8F5]",
        }
      : {
          badge: "bg-[#15803D] text-[#FAF8F5]",
          arrowBox: "border-[#22C55E] bg-[#15803D]/25 text-[#4ADE80]",
          headline: "text-[#4ADE80]",
          alertBar: "border-[#22C55E]/55 bg-[#15803D]/20 text-[#FAF8F5]",
        };

  return (
    <div
      className={
        embedded
          ? "flex flex-col gap-3 rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5]/95 p-5 shadow-sm backdrop-blur-sm dark:border-[#3E2E24] dark:bg-[#1F1713]/95"
          : "min-h-screen bg-[#120E0C] p-3 sm:p-5 flex flex-col justify-between gap-4"
      }
    >
      {/* Operator / Standalone Bezel Controls */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] px-4 py-2.5 ${
          embedded
            ? "border-[#C9BFB2] bg-[#E6DDD0] dark:border-[#3E2E24] dark:bg-[#140E0B]"
            : "border-[#6B5B4D] bg-[#241C17]"
        }`}
      >
        <div className="flex flex-wrap items-center gap-3">
          {!embedded && (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C2D12] px-3 py-1.5 text-xs font-bold text-[#FAF8F5] shadow-sm transition hover:bg-[#5C200C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.cmdBack}</span>
            </Link>
          )}
          <LanguageSwitcher variant={embedded ? "light" : "board"} />
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              embedded ? "text-[#7C2D12] dark:text-[#F59E0B]" : "text-[#FDE68A]"
            } ${isKn ? "leading-relaxed" : ""}`}
          >
            <Radio className="h-3.5 w-3.5 text-[#4ADE80]" />
            {isSynced ? t.boardSyncActive : t.boardSyncInit}
          </span>
        </div>

        {/* Standalone Zone Selector + Launch Link */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold mr-1 ${
              embedded ? "text-[#57534E] dark:text-[#C8BEB3]" : "text-[#D6CFC4]"
            }`}
          >
            <SlidersHorizontal className="h-3 w-3" />
            {t.ledBoardNodeLabel}
          </span>
          {CARD_ZONE_IDS.map((id) => {
            const z = state.zones[id];
            const selected = id === activeZoneId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedBoardZone(id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  selected
                    ? "bg-[#D97706] text-[#FAF8F5] shadow-sm"
                    : embedded
                    ? "border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] text-[#1C1917] hover:bg-[#F3EFEA] dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:text-[#FAF8F5] dark:hover:bg-[#33261E]"
                    : "border-[1.5px] border-[#6B5B4D] bg-[#1B1512] text-[#E7E5E4] hover:bg-[#2F251F]"
                }`}
              >
                {getZoneName(z, mode)}
              </button>
            );
          })}

          {embedded ? (
            <Link
              href="/board"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-[#7C2D12] px-3 py-1 text-[11px] font-bold text-[#FAF8F5] shadow-sm transition hover:bg-[#5C200C]"
            >
              <span>{t.openFullscreenBoard}</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={toggleFullscreen}
              className="ml-1 inline-flex items-center gap-1 rounded-lg bg-[#D97706] px-2.5 py-1 text-[11px] font-bold text-[#FAF8F5] shadow-sm hover:bg-[#B45309]"
              title="Toggle Fullscreen LED Signboard"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? t.exitFullscreenBtn : t.fullscreenBtn}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Mysuru Dasara Civic Signboard Housing (#1B1512 Dark Sandstone/Espresso, Zero Blue) */}
      <div className="relative flex-1 flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-[#6B5B4D] led-matrix-espresso shadow-2xl">
        {/* 15% Opacity Jamboo Savari Royal Elephant + Mysore Palace Heritage Backdrop */}
        <JambooSavariBackdrop
          variant="dark"
          opacity={0.15}
          className="absolute inset-x-0 bottom-0 z-0 h-[78%]"
        />

        {/* Terracotta & Gold Top Bar with Larger VayuScanLogo */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#D97706] bg-gradient-to-r from-[#7C2D12] via-[#883214] to-[#5C200C] px-5 py-4 sm:px-7">
          <div className="flex items-center gap-4">
            <VayuScanLogo />
            <div>
              <div
                className={`font-serif text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-[#FDE68A] ${
                  isKn ? "leading-relaxed" : ""
                }`}
              >
                {isDefault
                  ? "VayuScan · ಮೈಸೂರು ದಸರಾ ಜಂಬೂ ಸವಾರಿ"
                  : t.boardTopBanner}
              </div>
              <h1
                className={`mt-0.5 font-serif text-xl sm:text-3xl font-bold tracking-tight text-[#FAF8F5] ${
                  isKn ? "leading-relaxed" : ""
                }`}
              >
                {isDefault ? (
                  <>
                    {zone.name}{" "}
                    <span className="font-sans font-semibold text-[#FCD34D]">
                      / {zone.nameKn}
                    </span>
                  </>
                ) : isKn ? (
                  zone.nameKn
                ) : (
                  zone.name
                )}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#FDE68A]/85">
                {t.boardDensityIst}
              </div>
              <div className="font-mono text-lg sm:text-2xl font-bold tabular-nums text-[#FAF8F5]">
                {zone.density.toFixed(1)} p/m²{" "}
                <span className="text-[#F59E0B]">·</span>{" "}
                <span className="text-[#FDE68A]">{clock}</span>
              </div>
            </div>
            <div
              className={`rounded-lg px-3.5 py-2 text-xs sm:text-base font-bold uppercase tracking-widest shadow-sm ${theme.badge}`}
            >
              {zone.status === "critical"
                ? t.boardStatusSurge
                : zone.status === "caution"
                ? t.boardStatusCaution
                : t.boardStatusSafe}
            </div>
          </div>
        </div>

        {/* Board Inner Content */}
        <div className="relative z-10 flex flex-1 flex-col justify-between gap-5 p-5 sm:p-7">
          {/* 108 Ambulance Green Corridor Priority Override */}
          {ambulanceActive && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 rounded-xl border-[1.5px] border-[#10B981] bg-[#047857]/35 px-4 py-3 text-center backdrop-blur-[2px]">
              <Ambulance className="h-8 w-8 shrink-0 animate-pulse text-[#6EE7B7]" />
              <div>
                {isDefault ? (
                  <>
                    <div className="text-base sm:text-2xl font-bold tracking-wide text-[#FAF8F5]">
                      YIELD FOR 108 AMBULANCE — CLEAR CENTER &amp; BYPASS LANE
                    </div>
                    <div className="text-sm sm:text-lg font-bold text-[#A7F3D0]">
                      ೧೦೮ ಆಂಬ್ಯುಲೆನ್ಸ್‌ಗೆ ದಾರಿ ಬಿಡಿ — ಪಕ್ಕಕ್ಕೆ ಸರಿಯಿರಿ
                    </div>
                  </>
                ) : (
                  <div
                    className={`text-base sm:text-2xl font-bold tracking-wide text-[#FAF8F5] ${
                      isKn ? "leading-relaxed" : ""
                    }`}
                  >
                    {t.boardAmbulanceBanner}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Main Directional Arrow & Bilingual Alert Box (1.5px Warm Bronze Outline) */}
          <div className="flex flex-1 flex-col justify-between gap-5 rounded-2xl border-[1.5px] border-[#6B5B4D] bg-[#14100E]/82 p-5 sm:p-7 backdrop-blur-[2px]">
            <div className="my-auto flex flex-col items-center justify-center gap-5 sm:gap-7 text-center md:flex-row md:text-left">
              <div
                className={`flex h-28 w-28 sm:h-36 sm:w-36 md:h-40 md:w-40 shrink-0 items-center justify-center rounded-2xl border-4 ${theme.arrowBox}`}
              >
                {zone.arrowDirection === "left" ? (
                  <span
                    className="text-6xl sm:text-7xl md:text-8xl font-bold leading-none animate-pulse"
                    aria-label="Take Left Parallel Lane"
                  >
                    ⬅
                  </span>
                ) : zone.arrowDirection === "caution" ? (
                  <AlertTriangle className="h-16 w-16 sm:h-24 sm:w-24 animate-pulse" />
                ) : (
                  <CheckCircle2 className="h-16 w-16 sm:h-24 sm:w-24" />
                )}
              </div>

              <div className="space-y-2 sm:space-y-3">
                {!isKn && (
                  <div
                    className={`font-serif text-3xl sm:text-5xl md:text-6xl font-bold uppercase tracking-tight leading-none ${theme.headline}`}
                  >
                    {zone.ledHeadlineEn}
                  </div>
                )}
                {!isEn && (
                  <div
                    className={`text-2xl sm:text-3xl md:text-4xl font-bold leading-relaxed ${
                      isKn ? theme.headline : "text-[#FAF8F5]"
                    }`}
                  >
                    {zone.ledHeadlineKn}
                  </div>
                )}
              </div>
            </div>

            {/* Active Alert Banner + Heritage Wall Warning */}
            <div
              className={`rounded-xl border-[1.5px] px-4 py-3.5 sm:py-4 ${theme.alertBar}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <div>
                  {!isKn && (
                    <div className="text-base sm:text-xl md:text-2xl font-bold tracking-tight">
                      {zone.ledSubtextEn}
                    </div>
                  )}
                  {!isEn && (
                    <div
                      className={`mt-0.5 text-sm sm:text-lg font-semibold leading-relaxed ${
                        isKn ? "text-[#FAF8F5] sm:text-xl" : "text-[#FDE68A]"
                      }`}
                    >
                      {zone.ledSubtextKn}
                    </div>
                  )}
                </div>

                {zone.status !== "safe" && (
                  <div className="inline-flex items-center gap-2 rounded-lg border-[1.5px] border-[#D97706] bg-[#241C17] px-3 py-2 text-xs sm:text-sm font-bold text-[#FDE68A]">
                    <ShieldAlert className="h-5 w-5 shrink-0 text-[#F59E0B]" />
                    <div className={isKn ? "leading-relaxed" : ""}>
                      {isDefault ? (
                        <>
                          <div>Do NOT climb heritage walls or trees</div>
                          <div className="text-[11px] sm:text-xs font-medium text-[#FEF3C7]">
                            ಪಾರಂಪರಿಕ ಗೋಡೆ ಅಥವಾ ಮರ ಹತ್ತಬೇಡಿ
                          </div>
                        </>
                      ) : (
                        <div>{t.boardHeritageWarning}</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Nearest Basic Amenities Strip (Clearly Outlined #6B5B4D Boxes, Zero Blue) */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center justify-between rounded-xl border-[1.5px] border-[#6B5B4D] bg-[#241C17]/90 px-4 py-3.5 backdrop-blur-[2px]">
              <div className="flex items-center gap-3">
                <Droplets className="h-7 w-7 text-[#4ADE80] shrink-0" />
                <div className={isKn ? "leading-relaxed" : ""}>
                  <div className="text-sm sm:text-base font-bold text-[#FAF8F5]">
                    {t.boardWaterTitle}
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-[#BBF7D0]">
                    {isDefault
                      ? `ಕುಡಿಯುವ ನೀರು · ${zone.amenities.directionHint}`
                      : isKn
                      ? zone.amenities.directionHintKn
                      : zone.amenities.directionHint}
                  </div>
                </div>
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#4ADE80]">
                {zone.amenities.waterMeters}m
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border-[1.5px] border-[#6B5B4D] bg-[#241C17]/90 px-4 py-3.5 backdrop-blur-[2px]">
              <div className="flex items-center gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-md border-[1.5px] border-[#F59E0B] text-xs font-bold text-[#FCD34D] shrink-0">
                  WC
                </div>
                <div className={isKn ? "leading-relaxed" : ""}>
                  <div className="text-sm sm:text-base font-bold text-[#FAF8F5]">
                    {t.boardRestroomsTitle}
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-[#FDE68A]">
                    {isDefault
                      ? `ಶೌಚಾಲಯಗಳು · ${zone.amenities.directionHintKn}`
                      : isKn
                      ? zone.amenities.directionHintKn
                      : zone.amenities.directionHint}
                  </div>
                </div>
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#FCD34D]">
                {zone.amenities.restroomMeters}m
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border-[1.5px] border-[#6B5B4D] bg-[#241C17]/90 px-4 py-3.5 backdrop-blur-[2px]">
              <div className="flex items-center gap-3">
                <Cross className="h-7 w-7 text-[#FCA5A5] shrink-0" />
                <div className={isKn ? "leading-relaxed" : ""}>
                  <div className="text-sm sm:text-base font-bold text-[#FAF8F5]">
                    {t.boardFirstAidTitle}
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-[#FECACA]">
                    {isDefault
                      ? "ಪ್ರಥಮ ಚಿಕಿತ್ಸಾ ಕೇಂದ್ರ · 108 Point"
                      : t.boardFirstAidSub}
                  </div>
                </div>
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#FCA5A5]">
                {zone.amenities.firstAidMeters}m
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
