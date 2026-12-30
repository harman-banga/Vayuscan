"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Compass, Radio, RotateCcw } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useTheme } from "@/components/ThemeProvider";
import {
  CELL_TOWER_SECTORS,
  HexZoneState,
} from "@/lib/future-hex-data";
import { getZoneStatusLabel } from "@/lib/i18n";
import { ZoneStatus } from "@/types/corridor";

interface FutureHexMapProps {
  hexZones: HexZoneState[];
}

const JAMBOO_SAVARI_SPINE: [number, number][] = [
  [12.3052, 76.6552], // Mysore Palace
  [12.3046, 76.6512], // Chamaraja Circle
  [12.3082, 76.6531], // KR Circle
  [12.3108, 76.6510], // Devaraja Market
  [12.3130, 76.6525], // Sayyaji Rao Road
  [12.3270, 76.6538], // Bannimantap Grounds
];

function hexColorForStatus(
  status: ZoneStatus,
  isDark = false
): {
  stroke: string;
  fill: string;
  fillOpacity: number;
  badgeBg: string;
  badgeText: string;
} {
  if (status === "critical") {
    return {
      stroke: isDark ? "#EF4444" : "#7C2D12",
      fill: isDark ? "#C2410C" : "#7C2D12",
      fillOpacity: isDark ? 0.56 : 0.54,
      badgeBg: isDark ? "#C2410C" : "#7C2D12",
      badgeText: "#FAF8F5",
    };
  }
  if (status === "caution") {
    return {
      stroke: isDark ? "#F59E0B" : "#B45309",
      fill: isDark ? "#D97706" : "#B45309",
      fillOpacity: isDark ? 0.44 : 0.42,
      badgeBg: isDark ? "#D97706" : "#B45309",
      badgeText: "#FAF8F5",
    };
  }
  // Muted sage green for Safe (<3 p/m²)
  return {
    stroke: isDark ? "#65A30D" : "#4D7C5B",
    fill: isDark ? "#65A30D" : "#4D7C5B",
    fillOpacity: isDark ? 0.34 : 0.34,
    badgeBg: isDark ? "#65A30D" : "#4D7C5B",
    badgeText: isDark ? "#140E0B" : "#FAF8F5",
  };
}

export default function FutureHexMap({ hexZones }: FutureHexMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const hexLayerRef = useRef<L.LayerGroup | null>(null);
  const towerLayerRef = useRef<L.LayerGroup | null>(null);

  const [selectedHexId, setSelectedHexId] = useState<string>("HEX-02");
  const { mode, t } = useLanguage();
  const { isDark } = useTheme();
  const isKn = mode === "kn";

  const selectedHex =
    hexZones.find((h) => h.id === selectedHexId) ?? hexZones[0];

  // Initialize Leaflet + OpenStreetMap once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [12.3145, 76.6512],
      zoom: 14,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const hexLayer = L.layerGroup().addTo(map);
    const towerLayer = L.layerGroup().addTo(map);
    hexLayerRef.current = hexLayer;
    towerLayerRef.current = towerLayer;
    mapRef.current = map;

    const allVertices = hexZones.flatMap((h) => h.vertices);
    if (allVertices.length > 0) {
      map.fitBounds(L.latLngBounds(allVertices), {
        padding: [26, 26],
        maxZoom: 15,
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      hexLayerRef.current = null;
      towerLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Render hexagonal L.polygon grid + Jamboo Savari reference spine
  useEffect(() => {
    const map = mapRef.current;
    const hexLayer = hexLayerRef.current;
    const towerLayer = towerLayerRef.current;
    if (!map || !hexLayer || !towerLayer) return;

    hexLayer.clearLayers();
    towerLayer.clearLayers();

    const popupPrimary = isDark ? "#FAF8F5" : "#1C1917";
    const popupSecondary = isDark ? "#C8BEB3" : "#57534E";
    const popupAccent = isDark ? "#F59E0B" : "#7C2D12";
    const popupDivider = isDark ? "#3E2E24" : "#E6DDD0";
    const popupDashed = isDark ? "#3E2E24" : "#C9BFB2";

    // Subtle 5-km Jamboo Savari spine reference line
    L.polyline(JAMBOO_SAVARI_SPINE, {
      color: isDark ? "#C8BEB3" : "#57534E",
      weight: 2.5,
      opacity: 0.55,
      dashArray: "6, 6",
      interactive: false,
    }).addTo(hexLayer);

    // Draw pure Leaflet L.polygon hexagons
    hexZones.forEach((hex) => {
      const palette = hexColorForStatus(hex.status, isDark);
      const isSelected = hex.id === selectedHexId;
      const areaLabel = isKn ? hex.areaNameKn : hex.areaName;
      const statusText = getZoneStatusLabel(hex.status, mode);

      const polygon = L.polygon(hex.vertices, {
        color: isSelected
          ? isDark
            ? "#FAF8F5"
            : "#1C1917"
          : palette.stroke,
        weight: isSelected ? 3 : 1.75,
        opacity: isSelected ? 0.95 : 0.85,
        fillColor: palette.fill,
        fillOpacity: palette.fillOpacity,
      }).addTo(hexLayer);

      const popupHtml = `
        <div style="min-width:225px;font-size:12px;line-height:1.55;color:${popupPrimary};">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid ${popupDivider};padding-bottom:6px;margin-bottom:6px;">
            <span style="font-family:monospace;font-weight:700;color:${popupAccent};font-size:12.5px;">${hex.id}</span>
            <span style="background:${palette.badgeBg};color:${palette.badgeText};border-radius:4px;padding:1px 7px;font-size:10px;font-weight:700;letter-spacing:0.04em;">${statusText}</span>
          </div>
          <div style="margin-bottom:3px;"><span style="color:${popupSecondary};">${t.futureHexIdLabel}:</span> <strong style="font-family:monospace;">${hex.id}</strong></div>
          <div style="margin-bottom:3px;"><span style="color:${popupSecondary};">${t.futureAreaNameLabel}:</span> <strong>${areaLabel}</strong></div>
          <div style="margin-bottom:3px;"><span style="color:${popupSecondary};">${t.futureDevicesLabel}:</span> <strong style="font-family:monospace;">${hex.activeDevices.toLocaleString("en-IN")} ${t.futureDevicesUnit}</strong></div>
          <div style="margin-bottom:3px;"><span style="color:${popupSecondary};">${t.densityLabel}:</span> <strong style="font-family:monospace;color:${palette.stroke};">${hex.density.toFixed(1)} p/m²</strong></div>
          <div style="margin-bottom:3px;"><span style="color:${popupSecondary};">${t.futureStatusLabel}:</span> <strong style="color:${palette.stroke};">${statusText}</strong></div>
          <div style="margin-top:5px;padding-top:5px;border-top:1px dashed ${popupDashed};font-size:11px;">
            <span style="color:${popupSecondary};">${t.futurePrimarySourceLabel}:</span><br/>
            <strong style="color:${popupAccent};">${t.futurePrimarySourceValue}</strong> <span style="font-family:monospace;color:${popupSecondary};">(${hex.towerId})</span>
          </div>
        </div>
      `;

      polygon.bindPopup(popupHtml);

      polygon.on("click", () => {
        setSelectedHexId(hex.id);
      });

      polygon.on("mouseover", () => {
        polygon.setStyle({
          weight: 3,
          fillOpacity: Math.min(0.72, palette.fillOpacity + 0.12),
        });
      });

      polygon.on("mouseout", () => {
        polygon.setStyle({
          weight: isSelected ? 3 : 1.75,
          fillOpacity: palette.fillOpacity,
        });
      });

      // Subtle center micro-label (non-interactive so polygon click handles it)
      const labelIcon = L.divIcon({
        className: "vayuscan-div-icon",
        html: `<div style="pointer-events:none;display:inline-flex;align-items:center;gap:4px;background:${
          isDark ? "rgba(31,23,19,0.92)" : "rgba(250,248,245,0.88)"
        };border:1px solid ${palette.stroke};border-radius:4px;padding:1px 5px;font-family:monospace;font-size:9.5px;font-weight:700;color:${popupPrimary};white-space:nowrap;box-shadow:0 1px 3px rgba(28,25,23,0.18);">
          <span>${hex.id}</span>
          <span style="color:${palette.stroke};">${hex.density.toFixed(1)}</span>
        </div>`,
        iconSize: [74, 18],
        iconAnchor: [37, 9],
      });

      L.marker(hex.center, {
        icon: labelIcon,
        interactive: false,
      }).addTo(hexLayer);
    });

    // Place 4 anonymized Cell Tower Sector markers along the corridor
    CELL_TOWER_SECTORS.forEach((tower) => {
      const towerIcon = L.divIcon({
        className: "vayuscan-div-icon",
        html: `<div style="display:flex;align-items:center;gap:4px;background:${
          isDark ? "#1F1713" : "#FAF8F5"
        };color:${isDark ? "#F59E0B" : "#7C2D12"};border:2px solid ${
          isDark ? "#F59E0B" : "#B45309"
        };border-radius:999px;padding:3px 7px;font-size:10px;font-weight:800;font-family:monospace;box-shadow:0 3px 10px rgba(28,25,23,0.28);white-space:nowrap;">
          <span style="display:inline-block;width:7px;height:7px;border-radius:999px;background:${
            isDark ? "#F59E0B" : "#B45309"
          };"></span>
          <span>${tower.id}</span>
        </div>`,
        iconSize: [96, 24],
        iconAnchor: [48, 12],
      });

      const towerMarker = L.marker([tower.lat, tower.lng], {
        icon: towerIcon,
        zIndexOffset: 900,
      }).addTo(towerLayer);

      const towerTitle = isKn ? tower.labelKn : tower.label;
      const towerNote = isKn ? tower.coverageNoteKn : tower.coverageNote;

      towerMarker.bindPopup(`
        <div style="min-width:220px;font-size:12px;line-height:1.5;color:${popupPrimary};">
          <div style="display:inline-block;background:${
            isDark ? "#D97706" : "#B45309"
          };color:#FAF8F5;border-radius:4px;padding:2px 6px;font-family:monospace;font-size:10px;font-weight:700;margin-bottom:6px;">
            ${t.futureTelecomBadge}
          </div>
          <div style="font-weight:700;color:${popupAccent};">${tower.id} · ${towerTitle}</div>
          <div style="font-family:monospace;font-size:11px;color:${popupSecondary};margin-top:2px;">Azimuths: ${tower.azimuths}</div>
          <div style="margin-top:4px;color:${popupSecondary};">${towerNote}</div>
        </div>
      `);
    });
  }, [hexZones, selectedHexId, mode, isKn, isDark, t]);

  const fitCorridorGrid = () => {
    const map = mapRef.current;
    if (!map) return;
    const allVertices = hexZones.flatMap((h) => h.vertices);
    if (allVertices.length > 0) {
      map.fitBounds(L.latLngBounds(allVertices), {
        padding: [26, 26],
        maxZoom: 15,
      });
    }
  };

  const selectedPalette = hexColorForStatus(selectedHex.status, isDark);

  return (
    <section className="flex flex-col rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5]/95 p-5 shadow-sm backdrop-blur-sm dark:border-[#3E2E24] dark:bg-[#1F1713]/95">
      {/* Map Header & Legend */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[#7C2D12] dark:text-[#F59E0B]" />
          <div className={isKn ? "leading-relaxed" : ""}>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-lg font-bold tracking-tight text-[#1C1917] dark:text-[#FAF8F5]">
                {t.futureMapTitle}
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-md border-[1.5px] border-[#B45309] bg-[#B45309]/12 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#B45309] dark:border-[#F59E0B]/60 dark:bg-[#D97706]/20 dark:text-[#F59E0B]">
                <Radio className="h-3 w-3" />
                <span>{t.futureTelecomBadge}</span>
              </span>
            </div>
            <p className="text-xs text-[#57534E] dark:text-[#C8BEB3]">{t.futureMapSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#57534E] dark:text-[#C8BEB3]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm border border-[#4D7C5B] bg-[#4D7C5B]/60 dark:border-[#65A30D] dark:bg-[#65A30D]/60" />
            {t.futureLegendSafe}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm border border-[#B45309] bg-[#B45309]/65 dark:border-[#F59E0B] dark:bg-[#D97706]/65" />
            {t.futureLegendCaution}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm border border-[#7C2D12] bg-[#7C2D12]/75 dark:border-[#EF4444] dark:bg-[#C2410C]/75" />
            {t.futureLegendCritical}
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#7C2D12] dark:text-[#F59E0B]">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-[#B45309] bg-[#FAF8F5] dark:border-[#F59E0B] dark:bg-[#1F1713]" />
            {t.futureLegendTower}
          </span>

          <button
            type="button"
            onClick={fitCorridorGrid}
            className="inline-flex items-center gap-1.5 rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0] px-3 py-1.5 text-xs font-bold text-[#1C1917] transition hover:bg-[#DBD0C0] dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:text-[#FAF8F5] dark:hover:bg-[#33261E]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.btnFitRoute}</span>
          </button>
        </div>
      </div>

      {/* Leaflet Hexagonal Map Container */}
      <div className="relative min-h-[470px] w-full overflow-hidden rounded-xl border-[1.5px] border-[#C9BFB2] dark:border-[#3E2E24]">
        <div ref={mapContainerRef} className="h-[470px] w-full" />
      </div>

      {/* Selected Hex Inspector Strip */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0]/60 px-4 py-2.5 text-xs dark:border-[#3E2E24] dark:bg-[#140E0B]/80">
        <div
          className={`flex flex-wrap items-center gap-2.5 ${
            isKn ? "leading-relaxed" : ""
          }`}
        >
          <span className="rounded bg-[#7C2D12] px-2 py-0.5 font-mono font-bold text-[#FAF8F5] dark:bg-[#C2410C]">
            {selectedHex.id}
          </span>
          <span className="font-bold text-[#1C1917] dark:text-[#FAF8F5]">
            {isKn ? selectedHex.areaNameKn : selectedHex.areaName}
          </span>
          <span className="text-[#C9BFB2] dark:text-[#3E2E24]">·</span>
          <span className="font-mono font-bold" style={{ color: selectedPalette.stroke }}>
            {selectedHex.density.toFixed(1)} p/m²
          </span>
          <span className="text-[#C9BFB2] dark:text-[#3E2E24]">·</span>
          <span className="font-mono text-[#1C1917] dark:text-[#FAF8F5]">
            {selectedHex.activeDevices.toLocaleString("en-IN")} {t.futureDevicesUnit}
          </span>
          <span className="text-[#C9BFB2] dark:text-[#3E2E24]">·</span>
          <span className="text-[#57534E] dark:text-[#C8BEB3]">
            {t.futurePrimarySourceValue} ({selectedHex.towerId})
          </span>
        </div>
        <span className="text-[11px] font-medium text-[#57534E] dark:text-[#C8BEB3]">
          {t.futureClickHexHint}
        </span>
      </div>
    </section>
  );
}
