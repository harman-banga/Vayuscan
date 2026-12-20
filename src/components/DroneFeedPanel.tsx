"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Cpu,
  Crosshair,
  Eye,
  RefreshCw,
  VideoOff,
} from "lucide-react";
import { computeZoneStatus } from "@/lib/corridor-data";
import { CorridorState, ZoneStatus } from "@/types/corridor";

interface DroneFeedPanelProps {
  state: CorridorState;
  onModeChange: (mode: "simulated" | "webcam") => void;
  onDroneDetection: (
    densityPct: number,
    estimatedPpm2: number,
    sourceLabel: string,
    syncToZone: boolean
  ) => void;
}

interface SimDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  isCenter: boolean;
}

export function DroneFeedPanel({
  state,
  onModeChange,
  onDroneDetection,
}: DroneFeedPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const baseFrameRef = useRef<Uint8ClampedArray | null>(null);
  const smoothPctRef = useRef<number>(36);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [autoTriggerEnabled, setAutoTriggerEnabled] = useState(true);

  const chamaraja = state.zones["chamaraja-circle"];
  const mode = state.drone.mode;

  const targetDensity = chamaraja.density;
  const targetStatus: ZoneStatus = computeZoneStatus(targetDensity);
  const simPct = Math.min(
    98,
    Math.max(14, Math.round((targetDensity / 7.2) * 100))
  );

  const stopWebcam = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    prevFrameRef.current = null;
    baseFrameRef.current = null;
    setCameraReady(false);
  }, []);

  const calibrateWebcamBaseline = useCallback(() => {
    baseFrameRef.current = null;
  }, []);

  // Simulated Aerial Drone Animation + Warm Charcoal Optical CV Grid
  useEffect(() => {
    if (mode !== "simulated") return;
    stopWebcam();
    setCameraError(null);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const dotCount =
      targetStatus === "critical" ? 135 : targetStatus === "caution" ? 72 : 28;

    const dots: SimDot[] = Array.from({ length: dotCount }, (_, idx) => {
      const clusterCenter =
        targetStatus === "critical"
          ? idx < dotCount * 0.72
          : targetStatus === "caution"
          ? idx < dotCount * 0.55
          : idx < dotCount * 0.35;

      const angle = Math.random() * Math.PI * 2;
      const radius = clusterCenter
        ? Math.random() * 68
        : 55 + Math.random() * 145;

      return {
        x: W / 2 + Math.cos(angle) * radius * 1.35,
        y: H / 2 + Math.sin(angle) * radius * 0.85,
        vx: (Math.random() - 0.5) * (targetStatus === "critical" ? 0.55 : 0.9),
        vy: (Math.random() - 0.5) * (targetStatus === "critical" ? 0.45 : 0.75),
        isCenter: clusterCenter,
      };
    });

    let rafId = 0;
    const cols = 6;
    const rows = 4;
    const cellW = W / cols;
    const cellH = H / rows;

    const render = () => {
      // Warm matte-charcoal aerial asphalt background (zero blue)
      ctx.fillStyle = "#141413";
      ctx.fillRect(0, 0, W, H);

      // Aerial street geometry (Chamaraja Circle intersection)
      ctx.strokeStyle = "rgba(250, 248, 245, 0.12)";
      ctx.lineWidth = 30;
      ctx.beginPath();
      ctx.moveTo(0, H / 2);
      ctx.lineTo(W, H / 2);
      ctx.moveTo(W / 2, 0);
      ctx.lineTo(W / 2, H);
      ctx.stroke();

      // Circle junction island
      ctx.fillStyle = "#262320";
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(180, 83, 9, 0.65)";
      ctx.lineWidth = 2;
      ctx.stroke();

      const gridCounts = new Array(cols * rows).fill(0);

      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;

        if (d.isCenter) {
          const dx = W / 2 - d.x;
          const dy = H / 2 - d.y;
          d.vx += dx * 0.0012;
          d.vy += dy * 0.0012;
        }

        if (d.x < 10 || d.x > W - 10) d.vx *= -1;
        if (d.y < 10 || d.y > H - 10) d.vy *= -1;
        d.x = Math.max(8, Math.min(W - 8, d.x));
        d.y = Math.max(8, Math.min(H - 8, d.y));

        const c = Math.min(cols - 1, Math.max(0, Math.floor(d.x / cellW)));
        const r = Math.min(rows - 1, Math.max(0, Math.floor(d.y / cellH)));
        gridCounts[r * cols + c] += 1;
      }

      // Draw CV Heatmap Grid
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const count = gridCounts[r * cols + c];
          const x = c * cellW;
          const y = r * cellH;

          if (count >= 7) {
            ctx.fillStyle = "rgba(185, 28, 28, 0.34)";
            ctx.strokeStyle = "rgba(239, 68, 68, 0.8)";
          } else if (count >= 4) {
            ctx.fillStyle = "rgba(180, 83, 9, 0.28)";
            ctx.strokeStyle = "rgba(245, 158, 11, 0.7)";
          } else {
            ctx.fillStyle = "rgba(21, 128, 61, 0.06)";
            ctx.strokeStyle = "rgba(250, 248, 245, 0.12)";
          }

          ctx.fillRect(x + 1, y + 1, cellW - 2, cellH - 2);
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);
        }
      }

      // Pedestrian dots
      for (const d of dots) {
        const distCenter = Math.hypot(d.x - W / 2, d.y - H / 2);
        const dotColor =
          targetStatus === "critical" && distCenter < 95
            ? "#FCA5A5"
            : targetStatus === "caution" && distCenter < 85
            ? "#FCD34D"
            : "#86EFAC";

        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Center ROI Target Box
      const roiX = cellW;
      const roiY = cellH * 0.5;
      const roiW = cellW * 4;
      const roiH = cellH * 3;
      ctx.strokeStyle =
        targetStatus === "critical"
          ? "#EF4444"
          : targetStatus === "caution"
          ? "#F59E0B"
          : "#22C55E";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(roiX, roiY, roiW, roiH);
      ctx.setLineDash([]);

      // Telemetry HUD overlay
      ctx.fillStyle = "rgba(20, 20, 19, 0.84)";
      ctx.fillRect(8, 8, 242, 22);
      ctx.fillStyle = "#FAF8F5";
      ctx.font = "600 10.5px monospace";
      ctx.fillText("DRONE-02 · ALT 45m · CHAMARAJA ROI", 14, 22);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [mode, targetStatus, stopWebcam]);

  // Live Webcam / Phone Camera Mode with HTML5 Canvas Motion + Occupancy CV
  useEffect(() => {
    if (mode !== "webcam") return;
    let cancelled = false;
    let rafId = 0;
    let lastEmit = 0;

    const startCamera = async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        setCameraError(
          "Camera API unavailable in this browser context. Switch to Simulated Drone Feed."
        );
        return;
      }

      try {
        setCameraError(null);
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "environment",
            width: { ideal: 640 },
            height: { ideal: 360 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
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
                if (isOccupied) {
                  cellScores[r * cols + c] += 1;
                }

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
              onDroneDetection(
                densityPct,
                estimatedPpm2,
                "Live Overhead Camera",
                autoTriggerEnabled
              );
            }
          }

          rafId = requestAnimationFrame(processFrame);
        };

        rafId = requestAnimationFrame(processFrame);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Camera permission denied or no webcam detected.";
        setCameraError(msg);
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      stopWebcam();
    };
  }, [mode, autoTriggerEnabled, onDroneDetection, stopWebcam]);

  const activePct = mode === "webcam" ? state.drone.densityPct : simPct;
  const activePpm2 =
    mode === "webcam" ? state.drone.estimatedPpm2 : chamaraja.density;
  const activeStatus = mode === "webcam" ? state.drone.status : targetStatus;

  const statusPill =
    activeStatus === "critical"
      ? "border-[#B91C1C] bg-[#B91C1C] text-[#FAF8F5]"
      : activeStatus === "caution"
      ? "border-[#B45309] bg-[#B45309] text-[#FAF8F5]"
      : "border-[#15803D] bg-[#15803D] text-[#FAF8F5]";

  const cardStatusStyle =
    activeStatus === "critical"
      ? "border-[#B91C1C]/35 bg-[#B91C1C]/10 text-[#B91C1C]"
      : activeStatus === "caution"
      ? "border-[#B45309]/35 bg-[#B45309]/10 text-[#B45309]"
      : "border-[#15803D]/35 bg-[#15803D]/10 text-[#15803D]";

  return (
    <section className="flex h-full flex-col justify-between rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5]/95 p-5 shadow-sm backdrop-blur-sm">
      {/* Header + Feed Mode Switch */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-[#7C2D12]" />
            <div>
              <h2 className="font-serif text-lg font-bold tracking-tight text-[#1C1917]">
                Aerial Drone / Live Webcam
              </h2>
              <p className="text-xs text-[#57534E]">
                Offline edge occupancy &amp; surge detection
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0]/80 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onModeChange("simulated")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition ${
                mode === "simulated"
                  ? "bg-[#7C2D12] text-[#FAF8F5] shadow-sm"
                  : "text-[#1C1917] hover:bg-[#FAF8F5]"
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Simulated Drone Feed</span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange("webcam")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition ${
                mode === "webcam"
                  ? "bg-[#7C2D12] text-[#FAF8F5] shadow-sm"
                  : "text-[#1C1917] hover:bg-[#FAF8F5]"
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Live Webcam</span>
            </button>
          </div>
        </div>

        {/* Optical Canvas Viewport */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#1B1512]">
          <video
            ref={videoRef}
            className="pointer-events-none absolute h-px w-px opacity-0"
            playsInline
            muted
            aria-hidden="true"
          />

          <canvas
            ref={canvasRef}
            width={480}
            height={300}
            className="h-full w-full object-cover"
          />

          <div
            className={`absolute right-2.5 top-2.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider shadow-sm ${statusPill}`}
          >
            {activeStatus === "critical"
              ? "Critical Trigger"
              : activeStatus === "caution"
              ? "Caution Trigger"
              : "Normal Flow"}
          </div>

          {mode === "webcam" && cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#141413]/95 p-5 text-center">
              <VideoOff className="mb-2 h-8 w-8 text-[#F59E0B]" />
              <p className="text-sm font-bold text-[#FAF8F5]">
                Webcam Feed Unavailable
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#D6CFC4]">
                {cameraError}
              </p>
              <button
                type="button"
                onClick={() => onModeChange("simulated")}
                className="mt-4 rounded-lg border border-[#B45309] bg-[#B45309] px-3.5 py-1.5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#92400E]"
              >
                Switch to Simulated Drone Feed
              </button>
            </div>
          )}

          {mode === "webcam" && cameraReady && !cameraError && (
            <div className="absolute bottom-2.5 left-2.5 right-2.5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={calibrateWebcamBaseline}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DDD5]/40 bg-[#141413]/85 px-2.5 py-1 text-[11px] font-semibold text-[#FAF8F5] hover:bg-[#292524]"
              >
                <RefreshCw className="h-3 w-3 text-[#F59E0B]" />
                Calibrate Empty Frame
              </button>
              <button
                type="button"
                onClick={() => setAutoTriggerEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                  autoTriggerEnabled
                    ? "border-[#15803D] bg-[#15803D]/90 text-[#FAF8F5]"
                    : "border-[#57534E] bg-[#141413]/85 text-[#D6CFC4]"
                }`}
              >
                <Crosshair className="h-3 w-3" />
                Auto-Trigger: {autoTriggerEnabled ? "ON" : "OFF"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Metrics & Auto-Trigger Status Cards */}
      <div className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#F3EFEA] p-3.5">
            <div className="text-xs font-semibold text-[#57534E]">
              Crowd Occupancy
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1C1917]">
              {activePct}%
            </div>
          </div>

          <div className="rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#F3EFEA] p-3.5">
            <div className="text-xs font-semibold text-[#57534E]">
              Estimated Density
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#7C2D12]">
              {activePpm2.toFixed(1)}{" "}
              <span className="text-xs font-medium text-[#57534E]">p/m²</span>
            </div>
          </div>
        </div>

        <div
          className={`flex items-center justify-between rounded-xl border-[1.5px] px-4 py-3 text-xs font-semibold ${cardStatusStyle}`}
        >
          <span>
            Auto-Alert Status (Chamaraja Circle):{" "}
            <strong className="uppercase">{activeStatus}</strong>
          </span>
          <span className="font-mono">
            {activeStatus === "critical"
              ? "> 5.0 p/m²"
              : activeStatus === "caution"
              ? "3.0–5.0 p/m²"
              : "< 3.0 p/m²"}
          </span>
        </div>
      </div>
    </section>
  );
}
