"use client";

import React from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Cross,
  Droplets,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { CARD_ZONE_IDS } from "@/lib/corridor-data";
import {
  getHeritageAlertText,
  getTrendText,
  getZoneActionText,
  getZoneStatusLabel,
} from "@/lib/i18n";
import { CorridorState, ZoneId } from "@/types/corridor";

interface ZoneStatusCardsProps {
  state: CorridorState;
  onCycleZone: (zoneId: ZoneId) => void;
}

export function ZoneStatusCards({ state, onCycleZone }: ZoneStatusCardsProps) {
  const { mode, t } = useLanguage();
  const isDefault = mode === "default";
  const isKn = mode === "kn";

  return (
    <section className="rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5]/95 p-6 shadow-sm backdrop-blur-sm dark:border-[#3E2E24] dark:bg-[#1F1713]/95">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Users className="h-5 w-5 text-[#7C2D12] dark:text-[#F59E0B]" />
          <div className={isKn ? "leading-relaxed" : ""}>
            <h2 className="font-serif text-lg font-bold tracking-tight text-[#1C1917] dark:text-[#FAF8F5]">
              {t.zonesTitle}
            </h2>
            <p className="text-xs text-[#57534E] dark:text-[#C8BEB3]">{t.zonesSubtitle}</p>
          </div>
        </div>
        <span className="rounded-md border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0] px-3 py-1 text-xs font-semibold text-[#1C1917] dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:text-[#FAF8F5]">
          {t.zonesHint}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {CARD_ZONE_IDS.map((zoneId) => {
          const zone = state.zones[zoneId];

          const cardFrame =
            zone.status === "critical"
              ? "border-[1.5px] border-[#B91C1C] bg-[#B91C1C]/[0.05] hover:bg-[#B91C1C]/[0.08] dark:bg-[#B91C1C]/15 dark:hover:bg-[#B91C1C]/20"
              : zone.status === "caution"
              ? "border-[1.5px] border-[#B45309] bg-[#B45309]/[0.05] hover:bg-[#B45309]/[0.08] dark:border-[#D97706] dark:bg-[#D97706]/15 dark:hover:bg-[#D97706]/20"
              : "border-[1.5px] border-[#C9BFB2] bg-[#F3EFEA]/80 hover:border-[#15803D] dark:border-[#3E2E24] dark:bg-[#140E0B]/80 dark:hover:border-[#65A30D]";

          const pillClass =
            zone.status === "critical"
              ? "bg-[#B91C1C] text-[#FAF8F5]"
              : zone.status === "caution"
              ? "bg-[#B45309] text-[#FAF8F5] dark:bg-[#D97706]"
              : "bg-[#15803D] text-[#FAF8F5] dark:bg-[#65A30D] dark:text-[#140E0B]";

          const densityColor =
            zone.status === "critical"
              ? "text-[#B91C1C] dark:text-[#EF4444]"
              : zone.status === "caution"
              ? "text-[#B45309] dark:text-[#F59E0B]"
              : "text-[#15803D] dark:text-[#65A30D]";

          const TrendIcon =
            zone.trend === "rising"
              ? ArrowUpRight
              : zone.trend === "falling"
              ? ArrowDownRight
              : ArrowRight;

          const trendColor =
            zone.trend === "rising"
              ? "text-[#B91C1C] dark:text-[#EF4444]"
              : zone.trend === "falling"
              ? "text-[#15803D] dark:text-[#65A30D]"
              : "text-[#57534E] dark:text-[#C8BEB3]";

          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onCycleZone(zone.id)}
              className={`flex flex-col justify-between rounded-xl p-5 text-left transition active:scale-[0.995] ${cardFrame}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className={isKn ? "leading-relaxed" : ""}>
                  <h3 className="text-base font-bold text-[#1C1917] dark:text-[#FAF8F5]">
                    {isDefault ? (
                      <>
                        {zone.name}{" "}
                        <span className="text-sm font-medium text-[#57534E] dark:text-[#C8BEB3]">
                          ({zone.nameKn})
                        </span>
                      </>
                    ) : isKn ? (
                      zone.nameKn
                    ) : (
                      zone.name
                    )}
                  </h3>
                  <div className="mt-0.5 font-mono text-xs text-[#57534E] dark:text-[#C8BEB3]">
                    KM {zone.kmMark.toFixed(1)} · {zone.lat.toFixed(4)},{" "}
                    {zone.lng.toFixed(4)}
                    {zone.id === "mysuru-railway-station"
                      ? isKn
                        ? " · 106k ಪ್ರಯಾಣಿಕರು/ದಿನ"
                        : " · 106k pax/day"
                      : ""}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-bold uppercase tracking-wide shadow-sm ${pillClass}`}
                >
                  {isDefault
                    ? zone.status
                    : getZoneStatusLabel(zone.status, mode)}
                </span>
              </div>

              <div className="my-4 flex items-baseline justify-between border-y border-[#C9BFB2] py-3 dark:border-[#3E2E24]">
                <div className="flex items-baseline gap-1.5">
                  <span
                    className={`font-mono text-3xl font-bold tabular-nums ${densityColor}`}
                  >
                    {zone.density.toFixed(1)}
                  </span>
                  <span className="text-xs font-medium text-[#57534E] dark:text-[#C8BEB3]">
                    {t.personsPerM2}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 font-mono text-xs font-semibold ${trendColor}`}
                >
                  <TrendIcon className="h-4 w-4" />
                  {getTrendText(zone, mode)}
                </span>
              </div>

              <div className={`space-y-2 text-xs ${isKn ? "leading-relaxed" : ""}`}>
                <p className="font-medium text-[#1C1917] dark:text-[#FAF8F5]">
                  {getZoneActionText(zone, mode)}
                </p>
                <p className="inline-flex items-center gap-1.5 text-[#57534E] dark:text-[#C8BEB3]">
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#B45309] dark:text-[#F59E0B]" />
                  <span>{getHeritageAlertText(zone, mode)}</span>
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#C9BFB2] pt-3 font-mono text-[11px] text-[#57534E] dark:border-[#3E2E24] dark:text-[#C8BEB3]">
                <span className="inline-flex items-center gap-1 rounded-md border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] px-2 py-1 dark:border-[#3E2E24] dark:bg-[#1F1713]">
                  <Droplets className="h-3 w-3 text-[#15803D] dark:text-[#65A30D]" />
                  {t.waterLabel} {zone.amenities.waterMeters}m
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] px-2 py-1 dark:border-[#3E2E24] dark:bg-[#1F1713]">
                  {t.wcLabel} {zone.amenities.restroomMeters}m
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] px-2 py-1 dark:border-[#3E2E24] dark:bg-[#1F1713]">
                  <Cross className="h-3 w-3 text-[#B91C1C] dark:text-[#EF4444]" />
                  {t.firstAidLabel} {zone.amenities.firstAidMeters}m
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
