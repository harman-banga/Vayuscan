"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Cctv,
  Cpu,
  QrCode,
  RefreshCw,
  VideoOff,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LocalVideoDevice } from "@/hooks/useMultiCameraHub";
import { computeZoneStatus, ROUTE_ORDER } from "@/lib/corridor-data";
import { getFeedKindBadge, getZoneName } from "@/lib/i18n";
import {
  CameraSlotConfig,
  CameraSourceMode,
  CorridorState,
  FeedKind,
  RemoteCameraNode,
  ZoneId,
  ZoneStatus,
} from "@/types/corridor";

interface CameraFeedTileProps {
  slot: CameraSlotConfig;
  state: CorridorState;
  remoteNode?: RemoteCameraNode;
  localDevices: LocalVideoDevice[];
  compact?: boolean;
  onUpdateSlot: (slotId: string, patch: Partial<CameraSlotConfig>) => void;
  onLocalTelemetry: (
    zoneId: ZoneId,
    densityPct: number,
    estimatedPpm2: number,
    sourceLabel: string,
    feedKind: FeedKind,
    syncToZone: boolean
  ) => void;
  onOpenPairingForZone: (zoneId: ZoneId, feedKind: FeedKind) => void;
}

interface SimDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  isCenter: boolean;
}

export function CameraFeedTile({
  slot,
  state,
  remoteNode,
  localDevices,
  compact = false,
  onUpdateSlot,
  onLocalTelemetry,
  onOpenPairingForZone,
}: CameraFeedTileProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const baseFrameRef = useRef<Uint8ClampedArray | null>(null);
  const smoothPctRef = useRef<number>(30);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [localMetrics, setLocalMetrics] = useState<{
    pct: number;
    ppm2: number;
  }>({ pct: 32, ppm2: 2.2 });

  const { mode, t } = useLanguage();
  const isKn = mode === "kn";
  const zone = state.zones[slot.zoneId];
  const effectiveMode: CameraSourceMode = remoteNode
    ? "remote"
    : slot.sourceMode;

  const stopLocalWebcam = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    prevFrameRef.current = null;
    baseFrameRef.current = null;
    setCameraReady(false);
  }, []);

  // Attach WebRTC MediaStream when a remote phone/device connects to this zone
  useEffect(() => {
    const vid = remoteVideoRef.current;
    if (!vid) return;
    if (effectiveMode === "remote" && remoteNode?.stream) {
      if (vid.srcObject !== remoteNode.stream) {
        vid.srcObject = remoteNode.stream;
        vid.play().catch(() => {});
      }
    } else if (vid.srcObject) {
      vid.srcObject = null;
    }
  }, [effectiveMode, remoteNode?.stream]);

  // Simulated CCTV / Drone Canvas Animation
  useEffect(() => {
    if (effectiveMode !== "simulated") return;
    stopLocalWebcam();
    setCameraError(null);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const zoneStatus = zone.status;
    const dotCount =
      zoneStatus === "critical" ? 110 : zoneStatus === "caution" ? 60 : 24;

    const dots: SimDot[] = Array.from({ length: dotCount }, (_, idx) => {
      const clusterCenter =
        zoneStatus === "critical"
          ? idx < dotCount * 0.7
          : zoneStatus === "caution"
          ? idx < dotCount * 0.55
          : idx < dotCount * 0.35;

      const angle = Math.random() * Math.PI * 2;
      const radius = clusterCenter
        ? Math.random() * 64
        : 48 + Math.random() * 140;

      return {
        x: W / 2 + Math.cos(angle) * radius * 1.3,
        y:
          slot.feedKind === "cctv"
            ? H * 0.56 + Math.sin(angle) * radius * 0.45
            : H / 2 + Math.sin(angle) * radius * 0.85,
        vx: (Math.random() - 0.5) * (zoneStatus === "critical" ? 0.5 : 0.85),
        vy: (Math.random() - 0.5) * (zoneStatus === "critical" ? 0.38 : 0.7),
        isCenter: clusterCenter,
      };
    });

    let rafId = 0;
    const cols = 6;
    const rows = 4;
    const cellW = W / cols;
    const cellH = H / rows;

    const render = () => {
      ctx.fillStyle = "#141413";
      ctx.fillRect(0, 0, W, H);

      if (slot.feedKind === "cctv") {
        // Elevated street-pole CCTV perspective corridor
        ctx.fillStyle = "#1D1917";
        ctx.beginPath();
        ctx.moveTo(W * 0.36, 0);
        ctx.lineTo(W * 0.64, 0);
        ctx.lineTo(W * 0.96, H);
        ctx.lineTo(W * 0.04, H);
        ctx.closePath();
        ctx.fill();

        // Heritage roadside curb lines
        ctx.strokeStyle = "rgba(217, 119, 6, 0.45)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(W * 0.36, 0);
        ctx.lineTo(W * 0.04, H);
        ctx.moveTo(W * 0.64, 0);
        ctx.lineTo(W * 0.96, H);
        ctx.stroke();

        // Center lane markings
        ctx.strokeStyle = "rgba(250, 248, 245, 0.18)";
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(W * 0.5, 0);
        ctx.lineTo(W * 0.5, H);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        // Overhead aerial drone nadir view
        ctx.strokeStyle = "rgba(250, 248, 245, 0.12)";
        ctx.lineWidth = 26;
        ctx.beginPath();
        ctx.moveTo(0, H / 2);
        ctx.lineTo(W, H / 2);
        ctx.moveTo(W / 2, 0);
        ctx.lineTo(W / 2, H);
        ctx.stroke();

        ctx.fillStyle = "#262320";
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(180, 83, 9, 0.65)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      const gridCounts = new Array(cols * rows).fill(0);

      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;

        if (d.isCenter) {
          const targetY = slot.feedKind === "cctv" ? H * 0.58 : H * 0.5;
          d.vx += (W / 2 - d.x) * 0.0012;
          d.vy += (targetY - d.y) * 0.0012;
        }

        if (d.x < 10 || d.x > W - 10) d.vx *= -1;
        if (d.y < 14 || d.y > H - 10) d.vy *= -1;
        d.x = Math.max(8, Math.min(W - 8, d.x));
        d.y = Math.max(12, Math.min(H - 8, d.y));

        const c = Math.min(cols - 1, Math.max(0, Math.floor(d.x / cellW)));
        const r = Math.min(rows - 1, Math.max(0, Math.floor(d.y / cellH)));
        gridCounts[r * cols + c] += 1;
      }

      // CV Heatmap Grid
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const count = gridCounts[r * cols + c];
          const x = c * cellW;
          const y = r * cellH;
          if (count >= 6) {
            ctx.fillStyle = "rgba(185, 28, 28, 0.34)";
            ctx.strokeStyle = "rgba(239, 68, 68, 0.78)";
          } else if (count >= 3) {
            ctx.fillStyle = "rgba(180, 83, 9, 0.25)";
            ctx.strokeStyle = "rgba(245, 158, 11, 0.65)";
          } else {
            ctx.fillStyle = "rgba(21, 128, 61, 0.05)";
            ctx.strokeStyle = "rgba(250, 248, 245, 0.1)";
          }
          ctx.fillRect(x + 1, y + 1, cellW - 2, cellH - 2);
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);
        }
      }

      // Crowd dots
      for (const d of dots) {
        const distCenter = Math.hypot(d.x - W / 2, d.y - H / 2);
        ctx.fillStyle =
          zoneStatus === "critical" && distCenter < 95
            ? "#FCA5A5"
            : zoneStatus === "caution" && distCenter < 85
            ? "#FCD34D"
            : "#86EFAC";
        ctx.beginPath();
        ctx.arc(d.x, d.y, slot.feedKind === "cctv" ? 3.1 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Center ROI Box
      ctx.strokeStyle =
        zoneStatus === "critical"
          ? "#EF4444"
          : zoneStatus === "caution"
          ? "#F59E0B"
          : "#22C55E";
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(cellW, cellH * 0.5, cellW * 4, cellH * 3);
      ctx.setLineDash([]);

      // Camera HUD tag
      const camShort = slot.label.split("·")[0]?.trim() || "Cam";
      ctx.fillStyle = "rgba(20, 20, 19, 0.85)";
      ctx.fillRect(8, 8, 252, 20);
      ctx.fillStyle = "#FAF8F5";
      ctx.font = "600 10px monospace";
      const tag =
        slot.feedKind === "drone"
          ? `DRONE · ALT 45m · ${zone.name.toUpperCase()}`
          : `CCTV ${camShort.toUpperCase()} · ${zone.name.toUpperCase()}`;
      ctx.fillText(tag.slice(0, 35), 13, 21);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [effectiveMode, slot.feedKind, slot.label, zone.name, zone.status, stopLocalWebcam]);

  // Local Webcam Feed (supports selecting specific USB / built-in cameras)
  useEffect(() => {
    if (effectiveMode !== "webcam") return;
    let cancelled = false;
    let rafId = 0;
    let lastEmit = 0;

    const startWebcam = async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        setCameraError("Browser camera API unavailable in this context.");
        return;
      }

      try {
        setCameraError(null);
        const videoConstraint: MediaTrackConstraints = slot.localDeviceId
          ? {
              deviceId: { exact: slot.localDeviceId },
              width: { ideal: 640 },
              height: { ideal: 360 },
            }
          : {
              facingMode: "environment",
              width: { ideal: 640 },
              height: { ideal: 360 },
            };

        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraint,
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = localVideoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        setCameraReady(true);

        const offscreen = document.createElement("canvas");
        offscreen.width = 96;
        offscreen.height = 54;
        const offCtx = offscreen.getContext("2d", { willReadFrequently: true });

        const processFrame = () => {
          if (cancelled) return;
          const displayCanvas = canvasRef.current;
          const dCtx = displayCanvas?.getContext("2d");

          if (displayCanvas && dCtx && offCtx && video.readyState >= 2) {
            const W = displayCanvas.width;
            const H = displayCanvas.height;

            dCtx.drawImage(video, 0, 0, W, H);
            offCtx.drawImage(video, 0, 0, offscreen.width, offscreen.height);

            const frame = offCtx.getImageData(
              0,
              0,
              offscreen.width,
              offscreen.height
            ).data;

            if (!baseFrameRef.current) {
              baseFrameRef.current = new Uint8ClampedArray(frame);
            }

            const prev = prevFrameRef.current;
            const base = baseFrameRef.current;

            const xStart = Math.floor(offscreen.width * 0.22);
            const xEnd = Math.floor(offscreen.width * 0.78);
            const yStart = Math.floor(offscreen.height * 0.18);
            const yEnd = Math.floor(offscreen.height * 0.82);

            let activePixels = 0;
            let totalCenterPixels = 0;

            const cols = 6;
            const rows = 4;
            const cellScores = new Array(cols * rows).fill(0);
            const cellTotals = new Array(cols * rows).fill(0);

            for (let y = 0; y < offscreen.height; y++) {
              for (let x = 0; x < offscreen.width; x++) {
                const i = (y * offscreen.width + x) * 4;
                const lum =
                  frame[i] * 0.299 + frame[i + 1] * 0.587 + frame[i + 2] * 0.114;
                const baseLum =
                  base[i] * 0.299 + base[i + 1] * 0.587 + base[i + 2] * 0.114;
                const prevLum = prev
                  ? prev[i] * 0.299 + prev[i + 1] * 0.587 + prev[i + 2] * 0.114
                  : lum;

                const diffBase = Math.abs(lum - baseLum);
                const diffMotion = Math.abs(lum - prevLum);
                const isOccupied = diffBase > 24 || diffMotion > 18;

                const c = Math.min(
                  cols - 1,
                  Math.floor((x / offscreen.width) * cols)
                );
                const r = Math.min(
                  rows - 1,
                  Math.floor((y / offscreen.height) * rows)
                );
                cellTotals[r * cols + c] += 1;
                if (isOccupied) cellScores[r * cols + c] += 1;

                if (x >= xStart && x <= xEnd && y >= yStart && y <= yEnd) {
                  totalCenterPixels += 1;
                  if (isOccupied) activePixels += 1;
                }
              }
            }

            prevFrameRef.current = new Uint8ClampedArray(frame);

            const rawOccupancy =
              totalCenterPixels > 0
                ? (activePixels / totalCenterPixels) * 100
                : 0;
            smoothPctRef.current =
              smoothPctRef.current * 0.82 +
              Math.min(100, rawOccupancy * 1.45) * 0.18;

            const densityPct = Math.round(smoothPctRef.current);
            const estimatedPpm2 = Math.max(
              1.4,
              Number((1.4 + (densityPct / 100) * 5.6).toFixed(1))
            );
            const cvStatus = computeZoneStatus(estimatedPpm2);

            const cellW = W / cols;
            const cellH = H / rows;
            for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                const ratio =
                  cellScores[r * cols + c] /
                  Math.max(1, cellTotals[r * cols + c]);
                if (ratio > 0.45) {
                  dCtx.fillStyle = "rgba(185, 28, 28, 0.34)";
                  dCtx.strokeStyle = "rgba(239, 68, 68, 0.85)";
                } else if (ratio > 0.22) {
                  dCtx.fillStyle = "rgba(180, 83, 9, 0.26)";
                  dCtx.strokeStyle = "rgba(245, 158, 11, 0.8)";
                } else {
                  dCtx.fillStyle = "rgba(21, 128, 61, 0.05)";
                  dCtx.strokeStyle = "rgba(250, 248, 245, 0.15)";
                }
                dCtx.fillRect(
                  c * cellW + 1,
                  r * cellH + 1,
                  cellW - 2,
                  cellH - 2
                );
                dCtx.lineWidth = 1;
                dCtx.strokeRect(
                  c * cellW + 1,
                  r * cellH + 1,
                  cellW - 2,
                  cellH - 2
                );
              }
            }

            dCtx.strokeStyle =
              cvStatus === "critical"
                ? "#EF4444"
                : cvStatus === "caution"
                ? "#F59E0B"
                : "#22C55E";
            dCtx.lineWidth = 2;
            dCtx.strokeRect(W * 0.22, H * 0.18, W * 0.56, H * 0.64);

            const now = performance.now();
            if (now - lastEmit > 650) {
              lastEmit = now;
              setLocalMetrics({ pct: densityPct, ppm2: estimatedPpm2 });
              onLocalTelemetry(
                slot.zoneId,
                densityPct,
                estimatedPpm2,
                slot.label,
                slot.feedKind,
                slot.syncToZone
              );
            }
          }

          rafId = requestAnimationFrame(processFrame);
        };

        rafId = requestAnimationFrame(processFrame);
      } catch (err) {
        setCameraError(
          err instanceof Error
            ? err.message
            : "Camera access denied or device busy."
        );
      }
    };

    startWebcam();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      stopLocalWebcam();
    };
  }, [
    effectiveMode,
    slot.localDeviceId,
    slot.zoneId,
    slot.label,
    slot.feedKind,
    slot.syncToZone,
    onLocalTelemetry,
    stopLocalWebcam,
  ]);

  const displayPct =
    effectiveMode === "remote" && remoteNode
      ? remoteNode.densityPct
      : effectiveMode === "webcam"
      ? localMetrics.pct
      : Math.min(98, Math.max(14, Math.round((zone.density / 7.2) * 100)));

  const displayPpm2 =
    effectiveMode === "remote" && remoteNode
      ? remoteNode.estimatedPpm2
      : effectiveMode === "webcam"
      ? localMetrics.ppm2
      : zone.density;

  const displayStatus: ZoneStatus = computeZoneStatus(displayPpm2);

  const badgeBg =
    displayStatus === "critical"
      ? "bg-[#B91C1C] text-[#FAF8F5]"
      : displayStatus === "caution"
      ? "bg-[#B45309] text-[#FAF8F5] dark:bg-[#D97706]"
      : "bg-[#15803D] text-[#FAF8F5] dark:bg-[#65A30D] dark:text-[#140E0B]";

  const effectiveFeedKind: FeedKind =
    effectiveMode === "remote" && remoteNode
      ? remoteNode.feedKind
      : slot.feedKind;

  const camBadgeLabel = slot.label.split("·")[0]?.trim() || "Cam";

  return (
    <div className="flex flex-col rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] p-3 shadow-sm dark:border-[#3E2E24] dark:bg-[#140E0B]/80">
      {/* Tile Top Controls */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF8F5] ${
              effectiveFeedKind === "drone"
                ? "bg-[#B45309] dark:bg-[#D97706]"
                : "bg-[#7C2D12] dark:bg-[#C2410C]"
            }`}
          >
            {effectiveFeedKind === "drone" ? (
              <Cpu className="h-3 w-3" />
            ) : (
              <Cctv className="h-3 w-3" />
            )}
            <span>{getFeedKindBadge(effectiveFeedKind, camBadgeLabel, mode)}</span>
          </span>

          <select
            aria-label="Assign camera view to corridor zone"
            value={slot.zoneId}
            onChange={(e) =>
              onUpdateSlot(slot.slotId, { zoneId: e.target.value as ZoneId })
            }
            disabled={Boolean(remoteNode)}
            className="max-w-[155px] truncate rounded-md border-[1.5px] border-[#C9BFB2] bg-[#F3EFEA] px-1.5 py-0.5 text-xs font-bold text-[#1C1917] focus:border-[#7C2D12] focus:outline-none disabled:opacity-80 dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:text-[#FAF8F5] dark:focus:border-[#F59E0B]"
          >
            {ROUTE_ORDER.map((zId) => (
              <option key={zId} value={zId}>
                {getZoneName(state.zones[zId], mode)}
              </option>
            ))}
          </select>
        </div>

        {/* Feed Kind + Source Mode Pills */}
        <div className="flex items-center gap-1">
          {!remoteNode && (
            <button
              type="button"
              onClick={() =>
                onUpdateSlot(slot.slotId, {
                  feedKind: slot.feedKind === "cctv" ? "drone" : "cctv",
                })
              }
              title="Toggle between fixed CCTV pole and optional Aerial Drone mode"
              className="rounded-md border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0] px-1.5 py-0.5 text-[10px] font-bold text-[#1C1917] hover:bg-[#DBD0C0] dark:border-[#3E2E24] dark:bg-[#2A1F19] dark:text-[#FAF8F5] dark:hover:bg-[#33261E]"
            >
              {slot.feedKind === "cctv" ? t.switchToDrone : t.switchToCctv}
            </button>
          )}

          <select
            aria-label="Select video source mode"
            value={effectiveMode}
            onChange={(e) =>
              onUpdateSlot(slot.slotId, {
                sourceMode: e.target.value as CameraSourceMode,
              })
            }
            disabled={Boolean(remoteNode)}
            className="rounded-md border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] px-1.5 py-0.5 text-[10px] font-semibold text-[#1C1917] focus:border-[#7C2D12] focus:outline-none dark:border-[#3E2E24] dark:bg-[#1F1713] dark:text-[#FAF8F5] dark:focus:border-[#F59E0B]"
          >
            <option value="simulated">{t.sourceCorridorCctv}</option>
            <option value="webcam">{t.sourceLocalWebcam}</option>
            <option value="remote">{t.sourceLiveUplink}</option>
          </select>
        </div>
      </div>

      {/* Video / Canvas Feed Frame */}
      <div
        className={`relative w-full overflow-hidden rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#1B1512] dark:border-[#3E2E24] ${
          compact ? "aspect-[16/10]" : "aspect-[16/9]"
        }`}
      >
        <video
          ref={localVideoRef}
          className="pointer-events-none absolute h-px w-px opacity-0"
          playsInline
          muted
          aria-hidden="true"
        />

        {effectiveMode === "remote" ? (
          remoteNode?.stream ? (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-3 text-center">
              <Cctv className="mb-1.5 h-6 w-6 text-[#F59E0B]" />
              <p
                className={`text-xs font-bold text-[#FAF8F5] ${
                  isKn ? "leading-relaxed" : ""
                }`}
              >
                {remoteNode
                  ? `${remoteNode.deviceLabel} · ${getZoneName(zone, mode)} (${
                      t.telemetryLinked
                    })`
                  : isKn
                  ? `${t.awaitingUplinkPrefix} ${getFeedKindBadge(
                      effectiveFeedKind,
                      camBadgeLabel,
                      mode
                    )} · ${getZoneName(zone, mode)}`
                  : `Awaiting ${camBadgeLabel} Uplink · ${zone.name}`}
              </p>
              <p className="mt-0.5 text-[10.5px] text-[#D6CFC4]">
                {remoteNode ? t.telemetryLinkedSub : t.awaitingUplinkSub}
              </p>
              {!remoteNode && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenPairingForZone(slot.zoneId, slot.feedKind)
                  }
                  className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#D97706] px-2.5 py-1 text-[10.5px] font-bold text-[#FAF8F5] hover:bg-[#B45309]"
                >
                  <QrCode className="h-3 w-3" />
                  <span>{t.linkCctvFeed}</span>
                </button>
              )}
            </div>
          )
        ) : (
          <canvas
            ref={canvasRef}
            width={440}
            height={260}
            className="h-full w-full object-cover"
          />
        )}

        {/* Top-Left Live Source Tag */}
        {effectiveMode === "remote" && remoteNode && (
          <div className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded bg-[#14100E]/85 px-2 py-0.5 font-mono text-[10px] font-bold text-[#FAF8F5]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4ADE80]" />
            <span>{remoteNode.deviceLabel}</span>
          </div>
        )}

        {/* Top-Right Status Badge */}
        <div
          className={`absolute right-2 top-2 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm ${badgeBg}`}
        >
          {displayStatus === "critical"
            ? t.badgeSurge
            : displayStatus === "caution"
            ? t.badgeCaution
            : t.badgeSafe}
        </div>

        {/* Local Webcam Error Fallback */}
        {effectiveMode === "webcam" && cameraError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1B1512]/95 p-3 text-center">
            <VideoOff className="mb-1.5 h-6 w-6 text-[#F59E0B]" />
            <p className="text-xs font-bold text-[#FAF8F5]">
              {t.webcamUnavailable}
            </p>
            <p className="mt-0.5 text-[10px] text-[#D6CFC4]">{cameraError}</p>
            <button
              type="button"
              onClick={() =>
                onUpdateSlot(slot.slotId, { sourceMode: "simulated" })
              }
              className="mt-2 rounded bg-[#B45309] px-2.5 py-1 text-[10px] font-bold text-[#FAF8F5]"
            >
              {t.useCorridorCctv}
            </button>
          </div>
        )}

        {/* Local Webcam Device Switcher & Calibrate Bar */}
        {effectiveMode === "webcam" && cameraReady && !cameraError && (
          <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1.5">
            {localDevices.length > 1 ? (
              <select
                aria-label="Choose local webcam device"
                value={slot.localDeviceId}
                onChange={(e) =>
                  onUpdateSlot(slot.slotId, { localDeviceId: e.target.value })
                }
                className="max-w-[145px] truncate rounded border border-[#6B5B4D] bg-[#14100E]/85 px-1.5 py-0.5 text-[10px] font-semibold text-[#FAF8F5]"
              >
                <option value="">{t.defaultCamera}</option>
                {localDevices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label}
                  </option>
                ))}
              </select>
            ) : (
              <span className="inline-flex items-center gap-1 rounded bg-[#14100E]/80 px-1.5 py-0.5 text-[10px] font-semibold text-[#FAF8F5]">
                <Camera className="h-3 w-3 text-[#4ADE80]" />
                {t.liveCamLabel}
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                baseFrameRef.current = null;
              }}
              className="inline-flex items-center gap-1 rounded border border-[#6B5B4D] bg-[#14100E]/85 px-2 py-0.5 text-[10px] font-semibold text-[#FAF8F5] hover:bg-[#292524]"
            >
              <RefreshCw className="h-2.5 w-2.5 text-[#F59E0B]" />
              {t.calibrateBtn}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Metric Strip */}
      <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#F3EFEA] px-2.5 py-1.5 text-xs dark:border-[#3E2E24] dark:bg-[#1F1713]">
        <div className="flex items-center gap-2.5 font-mono">
          <span className="font-bold tabular-nums text-[#1C1917] dark:text-[#FAF8F5]">
            {displayPct}%{" "}
            <span className="font-sans text-[10px] font-medium text-[#57534E] dark:text-[#C8BEB3]">
              {t.occLabel}
            </span>
          </span>
          <span className="text-[#C9BFB2] dark:text-[#3E2E24]">|</span>
          <span className="font-bold tabular-nums text-[#7C2D12] dark:text-[#F59E0B]">
            {displayPpm2.toFixed(1)}{" "}
            <span className="font-sans text-[10px] font-medium text-[#57534E] dark:text-[#C8BEB3]">
              p/m²
            </span>
          </span>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1 text-[10.5px] font-semibold text-[#57534E] dark:text-[#C8BEB3]">
          <input
            type="checkbox"
            checked={slot.syncToZone}
            onChange={(e) =>
              onUpdateSlot(slot.slotId, { syncToZone: e.target.checked })
            }
            className="h-3 w-3 accent-[#7C2D12] dark:accent-[#D97706]"
          />
          <span>{t.autoAlertLabel}</span>
        </label>
      </div>
    </div>
  );
}
