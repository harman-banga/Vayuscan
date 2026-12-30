"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  Cctv,
  Check,
  Copy,
  ExternalLink,
  Plus,
  QrCode,
  RefreshCw,
  X,
} from "lucide-react";
import { CameraFeedTile } from "@/components/CameraFeedTile";
import { useLanguage } from "@/components/LanguageProvider";
import { LocalVideoDevice } from "@/hooks/useMultiCameraHub";
import { ROUTE_ORDER } from "@/lib/corridor-data";
import { getZoneName } from "@/lib/i18n";
import {
  CameraSlotConfig,
  CorridorState,
  FeedKind,
  RemoteCameraNode,
  ZoneId,
} from "@/types/corridor";

interface MultiCameraPanelProps {
  state: CorridorState;
  slots: CameraSlotConfig[];
  roomCode: string;
  hubStatus: "initializing" | "ready" | "error";
  hubError: string | null;
  remoteNodes: Record<string, RemoteCameraNode>;
  localDevices: LocalVideoDevice[];
  expanded?: boolean;
  onUpdateSlot: (slotId: string, patch: Partial<CameraSlotConfig>) => void;
  onAddSlot: () => void;
  onLocalTelemetry: (
    zoneId: ZoneId,
    densityPct: number,
    estimatedPpm2: number,
    sourceLabel: string,
    feedKind: FeedKind,
    syncToZone: boolean
  ) => void;
  onRefreshDevices: () => void;
  onRegenerateRoom: () => void;
}

export function MultiCameraPanel({
  state,
  slots,
  roomCode,
  hubStatus,
  hubError,
  remoteNodes,
  localDevices,
  expanded = false,
  onUpdateSlot,
  onAddSlot,
  onLocalTelemetry,
  onRefreshDevices,
  onRegenerateRoom,
}: MultiCameraPanelProps) {
  const [pairingOpen, setPairingOpen] = useState(false);
  const [pairZoneId, setPairZoneId] = useState<ZoneId>("chamaraja-circle");
  const [pairFeedKind, setPairFeedKind] = useState<FeedKind>("cctv");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState<string>("https://vayuscan.vercel.app");
  const { mode, t } = useLanguage();
  const isKn = mode === "kn";

  useEffect(() => {
    if (typeof window !== "undefined" && window.location?.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  const camNumberForZone = useMemo(() => {
    const idx = slots.findIndex((s) => s.zoneId === pairZoneId);
    return idx >= 0 ? `Cam ${idx + 1}` : `Cam ${slots.length + 1}`;
  }, [slots, pairZoneId]);

  const cameraJoinUrl = useMemo(() => {
    if (!roomCode) return "";
    return `${origin}/camera?room=${encodeURIComponent(
      roomCode
    )}&zone=${encodeURIComponent(pairZoneId)}&kind=${encodeURIComponent(
      pairFeedKind
    )}&cam=${encodeURIComponent(camNumberForZone)}`;
  }, [origin, roomCode, pairZoneId, pairFeedKind, camNumberForZone]);

  useEffect(() => {
    if (!pairingOpen || !cameraJoinUrl) return;
    let active = true;
    QRCode.toDataURL(cameraJoinUrl, {
      width: 220,
      margin: 1,
      color: {
        dark: "#1C1917",
        light: "#FAF8F5",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pairingOpen, cameraJoinUrl]);

  const remoteList = Object.values(remoteNodes);

  // Match each slot to a remote phone assigned to that slot's zone (1-to-1)
  const matchedRemoteKeys = new Set<string>();
  const slotMatches = slots.map((slot) => {
    const match = remoteList.find(
      (r) => r.zoneId === slot.zoneId && !matchedRemoteKeys.has(r.nodeId)
    );
    if (match) matchedRemoteKeys.add(match.nodeId);
    return { slot, remoteNode: match };
  });

  // Any extra connected phones (e.g., 2 phones on the same zone or extra zones)
  const extraRemotes = remoteList.filter(
    (r) => !matchedRemoteKeys.has(r.nodeId)
  );

  const handleOpenPairingForZone = (zoneId: ZoneId, feedKind: FeedKind) => {
    setPairZoneId(zoneId);
    setPairFeedKind(feedKind);
    setPairingOpen(true);
  };

  const handleCopyUrl = async () => {
    if (!cameraJoinUrl) return;
    try {
      await navigator.clipboard.writeText(cameraJoinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permissions error
    }
  };

  return (
    <section className="flex h-full flex-col rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5]/95 p-5 shadow-sm backdrop-blur-sm dark:border-[#3E2E24] dark:bg-[#1F1713]/95">
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <Cctv className="h-5 w-5 text-[#7C2D12] dark:text-[#F59E0B]" />
          <div className={isKn ? "leading-relaxed" : ""}>
            <h2 className="font-serif text-lg font-bold tracking-tight text-[#1C1917] dark:text-[#FAF8F5]">
              {t.camPanelTitle}
            </h2>
            <p className="text-xs text-[#57534E] dark:text-[#C8BEB3]">{t.camPanelSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Room & Connected Counter */}
          <div className="inline-flex items-center gap-2 rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0] px-2.5 py-1.5 text-xs dark:border-[#3E2E24] dark:bg-[#2A1F19]">
            <span
              className={`h-2 w-2 rounded-full ${
                hubStatus === "ready"
                  ? "bg-[#15803D] dark:bg-[#65A30D]"
                  : hubStatus === "error"
                  ? "bg-[#B45309] dark:bg-[#F59E0B]"
                  : "bg-[#57534E] animate-pulse dark:bg-[#C8BEB3]"
              }`}
            />
            <span className="font-semibold text-[#1C1917] dark:text-[#FAF8F5]">{t.roomLabel}</span>
            <span className="font-mono font-bold text-[#7C2D12] dark:text-[#F59E0B]">
              {roomCode || "----"}
            </span>
            <span className="text-[#C9BFB2] dark:text-[#3E2E24]">|</span>
            <span className="font-mono font-bold text-[#047857] dark:text-[#65A30D]">
              {remoteList.length}{" "}
              {isKn
                ? t.cctvsLive
                : `CCTV${remoteList.length === 1 ? "" : "s"} Live`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setPairingOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C2D12] px-3 py-1.5 text-xs font-bold text-[#FAF8F5] shadow-sm transition hover:bg-[#5C200C] dark:bg-[#C2410C] dark:hover:bg-[#9A3412]"
          >
            <QrCode className="h-3.5 w-3.5 text-[#FDE68A]" />
            <span>{pairingOpen ? t.hideCctvUplink : t.addCctvUplink}</span>
          </button>

          {expanded && (
            <button
              type="button"
              onClick={onAddSlot}
              className="inline-flex items-center gap-1 rounded-lg bg-[#292524] px-3 py-1.5 text-xs font-bold text-[#FAF8F5] shadow-sm transition hover:bg-[#1C1917] dark:border dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:hover:bg-[#33261E]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.addFeedTile}</span>
            </button>
          )}
        </div>
      </div>

      {/* CCTV / Drone Node QR Uplink Drawer */}
      {pairingOpen && (
        <div className="mb-4 rounded-xl border-[1.5px] border-[#C9BFB2] border-l-4 border-l-[#D97706] bg-[#E6DDD0]/85 p-4 shadow-sm dark:border-[#3E2E24] dark:border-l-[#F59E0B] dark:bg-[#2A1F19]/90">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {qrDataUrl ? (
                <div className="shrink-0 rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] p-2 shadow-sm dark:border-[#3E2E24]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrDataUrl}
                    alt={t.qrAlt}
                    className="h-32 w-32"
                  />
                </div>
              ) : (
                <div className="flex h-36 w-36 items-center justify-center rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] text-xs text-[#57534E] dark:border-[#3E2E24] dark:bg-[#1F1713] dark:text-[#C8BEB3]">
                  Generating QR…
                </div>
              )}

              <div className={`space-y-2.5 max-w-md ${isKn ? "leading-relaxed" : ""}`}>
                <div className="flex items-center gap-2">
                  <Cctv className="h-4 w-4 text-[#7C2D12] dark:text-[#F59E0B]" />
                  <h3 className="font-serif text-base font-bold text-[#1C1917] dark:text-[#FAF8F5]">
                    {t.qrHeading}
                  </h3>
                </div>
                <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#C8BEB3]">
                  {t.qrDescPrefix}{" "}
                  <code className="rounded bg-[#FAF8F5] px-1 py-0.5 font-mono text-[#7C2D12] dark:bg-[#140E0B] dark:text-[#F59E0B]">
                    /camera
                  </code>{" "}
                  {t.qrDescMid}{" "}
                  <strong className="font-mono text-[#1C1917] dark:text-[#FAF8F5]">
                    {roomCode}
                  </strong>
                  {t.qrDescSuffix}{" "}
                  <strong className="text-[#1C1917] dark:text-[#FAF8F5]">{camNumberForZone}</strong>
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="text-xs font-semibold text-[#1C1917] dark:text-[#FAF8F5]">
                    {t.preAssignView}
                  </label>
                  <select
                    value={pairZoneId}
                    onChange={(e) => setPairZoneId(e.target.value as ZoneId)}
                    className="rounded-md border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] px-2 py-1 text-xs font-bold text-[#1C1917] dark:border-[#3E2E24] dark:bg-[#140E0B] dark:text-[#FAF8F5]"
                  >
                    {ROUTE_ORDER.map((zId) => (
                      <option key={zId} value={zId}>
                        {getZoneName(state.zones[zId], mode)}
                      </option>
                    ))}
                  </select>

                  <select
                    value={pairFeedKind}
                    onChange={(e) =>
                      setPairFeedKind(e.target.value as FeedKind)
                    }
                    className="rounded-md border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] px-2 py-1 text-xs font-bold text-[#1C1917] dark:border-[#3E2E24] dark:bg-[#140E0B] dark:text-[#FAF8F5]"
                  >
                    <option value="cctv">{t.unitFixedCctv}</option>
                    <option value="drone">{t.unitAerialDrone}</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#292524] px-3 py-1.5 text-xs font-bold text-[#FAF8F5] hover:bg-[#1C1917] dark:border dark:border-[#3E2E24] dark:bg-[#140E0B] dark:hover:bg-[#1F1713]"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[#4ADE80]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copied ? t.copiedLink : t.copyCctvLink}</span>
                  </button>

                  <Link
                    href={`/camera?room=${encodeURIComponent(
                      roomCode
                    )}&zone=${encodeURIComponent(
                      pairZoneId
                    )}&kind=${encodeURIComponent(
                      pairFeedKind
                    )}&cam=${encodeURIComponent(camNumberForZone)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#047857] px-3 py-1.5 text-xs font-bold text-[#FAF8F5] hover:bg-[#065F46]"
                  >
                    <span>{t.openCameraNode}</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>

                  <button
                    type="button"
                    onClick={onRefreshDevices}
                    className="inline-flex items-center gap-1 rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#F3EFEA] dark:border-[#3E2E24] dark:bg-[#140E0B] dark:text-[#FAF8F5] dark:hover:bg-[#1F1713]"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>
                      {t.detectWebcams} ({localDevices.length})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onRegenerateRoom}
                    className="rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-semibold text-[#57534E] hover:text-[#1C1917] dark:border-[#3E2E24] dark:bg-[#140E0B] dark:text-[#C8BEB3] dark:hover:text-[#FAF8F5]"
                  >
                    {t.newRoomCode}
                  </button>
                </div>

                {hubError && (
                  <p className="text-[11px] font-medium text-[#B45309] dark:text-[#F59E0B]">
                    Note: {hubError}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPairingOpen(false)}
              aria-label="Close QR pairing drawer"
              className="rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] p-1.5 text-[#57534E] hover:text-[#1C1917] dark:border-[#3E2E24] dark:bg-[#140E0B] dark:text-[#C8BEB3] dark:hover:text-[#FAF8F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Multi-Camera Grid */}
      <div
        className={`grid gap-3 ${
          expanded
            ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
            : "grid-cols-1 sm:grid-cols-2"
        }`}
      >
        {slotMatches.map(({ slot, remoteNode }) => (
          <CameraFeedTile
            key={slot.slotId}
            slot={slot}
            state={state}
            remoteNode={remoteNode}
            localDevices={localDevices}
            compact={!expanded}
            onUpdateSlot={onUpdateSlot}
            onLocalTelemetry={onLocalTelemetry}
            onOpenPairingForZone={handleOpenPairingForZone}
          />
        ))}

        {/* Render additional dynamically connected CCTV feeds automatically */}
        {extraRemotes.map((remote) => {
          const syntheticSlot: CameraSlotConfig = {
            slotId: `remote-${remote.nodeId}`,
            label: remote.deviceLabel,
            zoneId: remote.zoneId,
            feedKind: remote.feedKind,
            sourceMode: "remote",
            localDeviceId: "",
            syncToZone: true,
          };
          return (
            <CameraFeedTile
              key={syntheticSlot.slotId}
              slot={syntheticSlot}
              state={state}
              remoteNode={remote}
              localDevices={localDevices}
              compact={!expanded}
              onUpdateSlot={onUpdateSlot}
              onLocalTelemetry={onLocalTelemetry}
              onOpenPairingForZone={handleOpenPairingForZone}
            />
          );
        })}
      </div>
    </section>
  );
}
