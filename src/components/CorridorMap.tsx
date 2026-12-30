"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Ambulance,
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  ShieldAlert,
  Zap,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useTheme } from "@/components/ThemeProvider";
import { ROUTE_ORDER } from "@/lib/corridor-data";
import {
  getHeritageAlertText,
  getZoneActionText,
  getZoneName,
  getZoneStatusLabel,
} from "@/lib/i18n";
import { CorridorState, FeedKind, ZoneId, ZoneStatus } from "@/types/corridor";

interface CorridorMapProps {
  state: CorridorState;
  liveCameraZones?: Partial<Record<ZoneId, { label: string; feedKind: FeedKind }>>;
  onSelectOrCycleZone: (zoneId: ZoneId) => void;
}

const GOOGLE_MAPS_BYPASS_URL =
  "https://www.google.com/maps/dir/?api=1&origin=12.3052,76.6552&destination=12.3270,76.6538&waypoints=12.3095,76.6475|12.3178,76.6485&travelmode=driving";

const BYPASS_ROUTE_COORDS: [number, number][] = [
  [12.3052, 76.6552], // Mysore Palace East
  [12.3035, 76.6536], // Albert Victor Rd South
  [12.3033, 76.6502], // Albert Victor Parallel Bypass (around Chamaraja Circle)
  [12.3068, 76.6484], // Dhanvantri Rd South
  [12.3095, 76.6475], // JLB / Dhanvantri Feeder
  [12.3178, 76.6485], // Irwin Rd / Bypass North
  [12.3270, 76.6538], // Bannimantap Grounds Terminus
];

function statusHex(status: ZoneStatus, isDark = false): string {
  if (status === "critical") return isDark ? "#DC2626" : "#B91C1C";
  if (status === "caution") return isDark ? "#D97706" : "#B45309";
  return isDark ? "#65A30D" : "#15803D";
}

function interpolatePath(
  coords: [number, number][],
  t: number
): [number, number] {
  const segCount = coords.length - 1;
  const scaled = Math.max(0, Math.min(0.9999, t)) * segCount;
  const idx = Math.floor(scaled);
  const localT = scaled - idx;
  const [lat1, lng1] = coords[idx];
  const [lat2, lng2] = coords[idx + 1];
  return [lat1 + (lat2 - lat1) * localT, lng1 + (lng2 - lng1) * localT];
}

export default function CorridorMap({
  state,
  liveCameraZones = {},
  onSelectOrCycleZone,
}: CorridorMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const dynamicLayerRef = useRef<L.LayerGroup | null>(null);
  const ambulanceMarkerRef = useRef<L.Marker | null>(null);

  const [inspectedZoneId, setInspectedZoneId] =
    useState<ZoneId>("chamaraja-circle");
  const { mode, t } = useLanguage();
  const { isDark } = useTheme();
  const isKn = mode === "kn";

  const inspectedZone = state.zones[inspectedZoneId];

  // Initialize Leaflet map once on client with standard OpenStreetMap tiles
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [12.3052, 76.6552],
      zoom: 14,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    dynamicLayerRef.current = layerGroup;
    mapRef.current = map;

    const bounds = L.latLngBounds(
      ROUTE_ORDER.map((id) => {
        const z = state.zones[id];
        return [z.lat, z.lng] as [number, number];
      })
    );
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });

    return () => {
      map.remove();
      mapRef.current = null;
      dynamicLayerRef.current = null;
      ambulanceMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-render corridor polylines, bypass route, and zone markers on state change
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = dynamicLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    ambulanceMarkerRef.current = null;

    // 1. Subtle parallel bypass street reference line
    L.polyline(BYPASS_ROUTE_COORDS, {
      color: isDark ? "#C8BEB3" : "#78716C",
      weight: 3,
      opacity: 0.5,
      dashArray: "6, 6",
    }).addTo(layerGroup);

    // 2. Main 5-km Jamboo Savari polyline segments colored by zone status
    for (let i = 0; i < ROUTE_ORDER.length - 1; i++) {
      const from = state.zones[ROUTE_ORDER[i]];
      const to = state.zones[ROUTE_ORDER[i + 1]];
      const worst: ZoneStatus =
        from.status === "critical" || to.status === "critical"
          ? "critical"
          : from.status === "caution" || to.status === "caution"
          ? "caution"
          : "safe";

      L.polyline(
        [
          [from.lat, from.lng],
          [to.lat, to.lng],
        ],
        {
          color: statusHex(worst, isDark),
          weight: worst === "critical" ? 7 : 5,
          opacity: 0.9,
        }
      ).addTo(layerGroup);
    }

    const popupPrimary = isDark ? "#FAF8F5" : "#1C1917";
    const popupSecondary = isDark ? "#C8BEB3" : "#57534E";
    const popupAccent = isDark ? "#F59E0B" : "#7C2D12";

    // 3. Emergency Green Corridor animated bypass route
    if (state.ambulance.active) {
      L.polyline(BYPASS_ROUTE_COORDS, {
        color: "#047857",
        weight: 11,
        opacity: 0.22,
      }).addTo(layerGroup);

      const bypassLine = L.polyline(BYPASS_ROUTE_COORDS, {
        color: "#047857",
        weight: 5,
        opacity: 0.96,
        dashArray: "12, 8",
        className: "emerald-corridor-dash",
      }).addTo(layerGroup);

      bypassLine.bindPopup(
        `<div style="font-size:12px;line-height:1.5;color:${popupPrimary};">
          <strong style="color:#10B981;">${
            isKn
              ? "108 ತುರ್ತು ಹಸಿರು ಮಾರ್ಗ ಸಕ್ರಿಯ"
              : "108 Emergency Green Corridor Active"
          }</strong><br/>
          ${
            isKn
              ? "ಪರ್ಯಾಯ ಮಾರ್ಗ: ಆಲ್ಬರ್ಟ್ ವಿಕ್ಟರ್ ರಸ್ತೆ → ಧನ್ವಂತರಿ ರಸ್ತೆ → ಇರ್ವಿನ್ ರಸ್ತೆ"
              : "Bypass: Albert Victor Rd → Dhanvantri Rd → Irwin Rd"
          }<br/>
          <span style="font-family:monospace;font-weight:700;color:#10B981;">${
            state.ambulance.timeSavedPct
          }% ${t.fasterTransit} (${state.ambulance.etaBypassMin}m vs ${
          state.ambulance.etaMainMin
        }m)</span>
        </div>`
      );

      const ambulanceIcon = L.divIcon({
        className: "vayuscan-div-icon",
        html: `<div style="display:flex;align-items:center;gap:4px;background:#047857;color:#FAF8F5;border:2px solid #FAF8F5;border-radius:999px;padding:3px 8px;font-size:11px;font-weight:700;font-family:monospace;box-shadow:0 4px 12px rgba(4,120,87,0.45);white-space:nowrap;">108 ALS</div>`,
        iconSize: [68, 26],
        iconAnchor: [34, 13],
      });

      const ambMarker = L.marker(BYPASS_ROUTE_COORDS[1], {
        icon: ambulanceIcon,
        zIndexOffset: 1000,
      }).addTo(layerGroup);

      ambMarker
        .bindPopup(
          `<div style="font-size:12px;line-height:1.5;color:${popupPrimary};">
            <strong style="color:#10B981;">${state.ambulance.unitId} — ${
            isKn
              ? "ಉಷ್ಣಾಘಾತ ತುರ್ತು ರೋಗಿ"
              : state.ambulance.caseDescription
          }</strong><br/>
            ${
              isKn
                ? "ಮಾರ್ಗ: ಆಲ್ಬರ್ಟ್ ವಿಕ್ಟರ್ ರಸ್ತೆ → ಧನ್ವಂತರಿ ರಸ್ತೆ ಹಸಿರು ಮಾರ್ಗ"
                : `Route: ${state.ambulance.bypassRoute}`
            }<br/>
            <strong style="color:#10B981;">${state.ambulance.timeSavedPct}% ${
            t.fasterTransit
          }</strong>
          </div>`
        )
        .openPopup();

      ambulanceMarkerRef.current = ambMarker;
    }

    // 4. Landmark Circle Markers + Clean Label Badges
    ROUTE_ORDER.forEach((zoneId, idx) => {
      const zone = state.zones[zoneId];
      const zoneDisplay = getZoneName(zone, mode);
      const color = statusHex(zone.status, isDark);
      const isSelected = inspectedZoneId === zoneId;

      if (zone.status === "critical") {
        L.circleMarker([zone.lat, zone.lng], {
          radius: 17,
          color: color,
          weight: 2,
          opacity: 0.45,
          fillColor: color,
          fillOpacity: 0.16,
        }).addTo(layerGroup);
      }

      const circle = L.circleMarker([zone.lat, zone.lng], {
        radius: isSelected ? 10 : 8,
        color: isSelected ? popupAccent : isDark ? "#1F1713" : "#FAF8F5",
        weight: isSelected ? 3 : 2.5,
        fillColor: color,
        fillOpacity: 1,
      }).addTo(layerGroup);

      circle.bindPopup(
        `<div style="min-width:190px;font-size:12px;line-height:1.5;color:${popupPrimary};">
          <div style="font-weight:700;color:${popupAccent};">${zoneDisplay} (${zone.kmMark.toFixed(
          1
        )} km)</div>
          <div style="font-family:monospace;font-size:11px;color:${popupSecondary};">${zone.lat.toFixed(
            4
          )}° N, ${zone.lng.toFixed(4)}° E</div>
          <div style="margin-top:4px;">${
            t.densityLabel
          }: <strong style="font-family:monospace;color:${color};">${zone.density.toFixed(
          1
        )} p/m²</strong> (${getZoneStatusLabel(zone.status, mode)})</div>
          <div style="margin-top:3px;color:${popupSecondary};">${getZoneActionText(
            zone,
            mode
          )}</div>
        </div>`
      );

      circle.on("click", () => {
        setInspectedZoneId(zoneId);
      });

      const offsetRight = idx % 2 === 0;
      const liveCam = liveCameraZones[zoneId];
      const liveBadgeHtml = liveCam
        ? `<span style="background:${isDark ? "#65A30D" : "#047857"};color:${isDark ? "#140E0B" : "#FAF8F5"};border-radius:3px;padding:1px 4px;font-size:9px;font-weight:700;text-transform:uppercase;">${
            liveCam.feedKind === "drone"
              ? isKn
                ? "ಡ್ರೋನ್"
                : "DRONE"
              : isKn
              ? "ನೇರ"
              : "LIVE CAM"
          }</span>`
        : "";
      const labelIcon = L.divIcon({
        className: "vayuscan-div-icon",
        html: `<div style="display:inline-flex;align-items:center;gap:5px;background:${
          isDark ? "#1F1713" : "#FAF8F5"
        };border:1.5px solid ${
          isSelected
            ? isDark
              ? "#F59E0B"
              : "#7C2D12"
            : isDark
            ? "#3E2E24"
            : "#C9BFB2"
        };border-radius:6px;padding:2px 6px;font-size:10.5px;font-weight:600;color:${popupPrimary};box-shadow:0 2px 6px rgba(28,25,23,0.22);white-space:nowrap;">
          ${liveBadgeHtml}
          <span>${zoneDisplay}</span>
          <span style="font-family:monospace;font-weight:700;color:${color};">${zone.density.toFixed(
          1
        )}</span>
        </div>`,
        iconSize: [165, 22],
        iconAnchor: offsetRight ? [-12, 11] : [177, 11],
      });

      const labelMarker = L.marker([zone.lat, zone.lng], {
        icon: labelIcon,
        interactive: true,
      }).addTo(layerGroup);

      labelMarker.on("click", () => {
        setInspectedZoneId(zoneId);
        circle.openPopup();
      });
    });
  }, [state, inspectedZoneId, liveCameraZones, mode, isKn, isDark, t]);

  // Animate 108 Ambulance marker along the Green Corridor bypass
  useEffect(() => {
    if (!state.ambulance.active) return;

    let rafId = 0;
    const start = performance.now();
    const durationMs = 5200;

    const tick = (now: number) => {
      const marker = ambulanceMarkerRef.current;
      if (marker) {
        const progress = ((now - start) % durationMs) / durationMs;
        const [lat, lng] = interpolatePath(BYPASS_ROUTE_COORDS, progress);
        marker.setLatLng([lat, lng]);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [state.ambulance.active]);

  const recenterMysuru = () => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = L.latLngBounds(
      ROUTE_ORDER.map((id) => {
        const z = state.zones[id];
        return [z.lat, z.lng] as [number, number];
      })
    );
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
  };

  return (
    <section className="flex h-full flex-col rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5]/95 p-5 shadow-sm backdrop-blur-sm dark:border-[#3E2E24] dark:bg-[#1F1713]/95">
      {/* Header & Route Controls */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Compass className="h-5 w-5 text-[#7C2D12] dark:text-[#F59E0B]" />
          <div className={isKn ? "leading-relaxed" : ""}>
            <h2 className="font-serif text-lg font-bold tracking-tight text-[#1C1917] dark:text-[#FAF8F5]">
              {t.mapTitle}
            </h2>
            <p className="font-mono text-xs text-[#57534E] dark:text-[#C8BEB3]">
              {t.mapSubtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#57534E] dark:text-[#C8BEB3]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#15803D] dark:bg-[#65A30D]" />
            {t.legendSafe}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B45309] dark:bg-[#D97706]" />
            {t.legendCaution}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B91C1C] dark:bg-[#DC2626]" />
            {t.legendSurge}
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#047857] dark:text-[#65A30D]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#047857] dark:bg-[#65A30D]" />
            {t.legendBypass}
          </span>

          <button
            type="button"
            onClick={recenterMysuru}
            className="rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0] px-3 py-1.5 text-xs font-bold text-[#1C1917] transition hover:bg-[#DBD0C0] dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:text-[#FAF8F5] dark:hover:bg-[#33261E]"
          >
            {t.btnFitRoute}
          </button>

          <a
            href={GOOGLE_MAPS_BYPASS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#047857] px-3 py-1.5 text-xs font-bold text-[#FAF8F5] shadow-sm transition hover:bg-[#065F46]"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>{t.btnGoogleMaps}</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Emergency Green Corridor Active Callout */}
      {state.ambulance.active && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border-[1.5px] border-[#047857] bg-[#047857]/12 px-4 py-2.5 text-sm dark:border-[#65A30D] dark:bg-[#65A30D]/15">
          <div
            className={`flex items-center gap-2.5 font-bold text-[#047857] dark:text-[#65A30D] ${
              isKn ? "leading-relaxed" : ""
            }`}
          >
            <Ambulance className="h-4 w-4 shrink-0" />
            <span>
              {t.greenCorridorActive}{" "}
              {isKn
                ? "ಆಲ್ಬರ್ಟ್ ವಿಕ್ಟರ್ ರಸ್ತೆ → ಧನ್ವಂತರಿ ರಸ್ತೆ ಹಸಿರು ಮಾರ್ಗ"
                : state.ambulance.bypassRoute}
            </span>
          </div>
          <span className="rounded-md bg-[#047857] px-3 py-1 font-mono text-xs font-bold text-[#FAF8F5] dark:bg-[#65A30D] dark:text-[#140E0B]">
            {state.ambulance.timeSavedPct}% {t.fasterTransit} (
            {state.ambulance.etaBypassMin}m vs {state.ambulance.etaMainMin}m)
          </span>
        </div>
      )}

      {/* Real Leaflet OpenStreetMap Container */}
      <div className="relative flex-1 min-h-[430px] overflow-hidden rounded-xl border-[1.5px] border-[#C9BFB2] dark:border-[#3E2E24]">
        <div ref={mapContainerRef} className="h-full w-full min-h-[430px]" />
      </div>

      {/* Selected Zone Inspector Footer */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0]/60 px-4 py-2.5 text-xs dark:border-[#3E2E24] dark:bg-[#140E0B]/80">
        <div
          className={`flex flex-wrap items-center gap-2 min-w-0 ${
            isKn ? "leading-relaxed" : ""
          }`}
        >
          <MapPin className="h-4 w-4 shrink-0 text-[#7C2D12] dark:text-[#F59E0B]" />
          <span className="font-bold text-[#1C1917] dark:text-[#FAF8F5]">
            {getZoneName(inspectedZone, mode)}
          </span>
          <span className="font-mono text-[#57534E] dark:text-[#C8BEB3]">
            ({inspectedZone.lat.toFixed(4)}, {inspectedZone.lng.toFixed(4)})
          </span>
          <span className="text-[#C9BFB2] dark:text-[#3E2E24]">·</span>
          <span className="inline-flex items-center gap-1 text-[#57534E] dark:text-[#C8BEB3]">
            <ShieldAlert className="h-3.5 w-3.5 text-[#B45309] dark:text-[#F59E0B]" />
            {getHeritageAlertText(inspectedZone, mode)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectOrCycleZone(inspectedZoneId)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C2D12] px-3 py-1.5 text-xs font-bold text-[#FAF8F5] shadow-sm transition hover:bg-[#5C200C] dark:bg-[#C2410C] dark:hover:bg-[#9A3412]"
        >
          <Zap className="h-3.5 w-3.5 text-[#FDE68A]" />
          <span>
            {t.cycleStatusPrefix ? `${t.cycleStatusPrefix} ` : ""}
            {getZoneName(inspectedZone, mode)} {t.cycleStatusSuffix}
          </span>
        </button>
      </div>
    </section>
  );
}
