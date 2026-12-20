"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type Peer from "peerjs";
import type { DataConnection, MediaConnection } from "peerjs";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Cctv,
  Cpu,
  Radio,
  RefreshCw,
  Square,
  Video,
} from "lucide-react";
import { VayuScanLogo } from "@/components/VayuScanLogo";
import {
  CAMERA_SYNC_CHANNEL,
  CameraTelemetryMessage,
  LocalVideoDevice,
} from "@/hooks/useMultiCameraHub";
import {
  computeZoneStatus,
  createInitialCorridorState,
  ROUTE_ORDER,
} from "@/lib/corridor-data";
import { FeedKind, ZoneId } from "@/types/corridor";

export function CameraNodeClient() {
  const searchParams = useSearchParams();
  const initialRoom = (searchParams.get("room") || "").toUpperCase();
  const initialZoneParam = searchParams.get("zone") as ZoneId | null;
  const initialKindParam = searchParams.get("kind") as FeedKind | null;
  const initialCamParam = searchParams.get("cam") || "Cam 1";

  const initialZones = createInitialCorridorState().zones;
  const validInitialZone: ZoneId =
    initialZoneParam && initialZones[initialZoneParam]
      ? initialZoneParam
      : "chamaraja-circle";
  const validInitialKind: FeedKind =
    initialKindParam === "drone" ? "drone" : "cctv";

  const [roomCode, setRoomCode] = useState<string>(initialRoom);
  const [zoneId, setZoneId] = useState<ZoneId>(validInitialZone);
  const [feedKind, setFeedKind] = useState<FeedKind>(validInitialKind);
  const [deviceLabel, setDeviceLabel] = useState<string>(initialCamParam);
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment"
  );
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [localDevices, setLocalDevices] = useState<LocalVideoDevice[]>([]);

  const [isStreaming, setIsStreaming] = useState(false);
  const [connState, setConnState] = useState<
    "idle" | "connecting" | "live" | "error"
  >("idle");
  const [statusMessage, setStatusMessage] = useState<string>(
    "Enter your Command Room Code and start streaming."
  );
  const [metrics, setMetrics] = useState<{ pct: number; ppm2: number }>({
    pct: 24,
    ppm2: 2.1,
  });
  const [forceSurgeTest, setForceSurgeTest] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const peerRef = useRef<Peer | null>(null);
  const dataConnRef = useRef<DataConnection | null>(null);
  const mediaCallRef = useRef<MediaConnection | null>(null);
  const bcRef = useRef<BroadcastChannel | null>(null);

  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const baseFrameRef = useRef<Uint8ClampedArray | null>(null);
  const smoothPctRef = useRef<number>(24);
  const nodeIdRef = useRef<string>(
    `node-${Math.random().toString(36).slice(2, 8)}`
  );

  // Keep refs fresh inside animation loop
  const zoneIdRef = useRef(zoneId);
  zoneIdRef.current = zoneId;
  const feedKindRef = useRef(feedKind);
  feedKindRef.current = feedKind;
  const deviceLabelRef = useRef(deviceLabel);
  deviceLabelRef.current = deviceLabel;
  const forceSurgeRef = useRef(forceSurgeTest);
  forceSurgeRef.current = forceSurgeTest;

  useEffect(() => {
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      bcRef.current = new BroadcastChannel(CAMERA_SYNC_CHANNEL);
      return () => {
        bcRef.current?.close();
        bcRef.current = null;
      };
    }
  }, []);

  const refreshDevices = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.enumerateDevices
    ) {
      return;
    }
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      const vids = all
        .filter((d) => d.kind === "videoinput")
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Camera ${idx + 1}`,
        }));
      setLocalDevices(vids);
    } catch {
      // Ignore enumerateDevices errors
    }
  }, []);

  useEffect(() => {
    refreshDevices();
  }, [refreshDevices]);

  const sendTelemetry = useCallback((pct: number, ppm2: number) => {
    const payload: CameraTelemetryMessage = {
      type: "TELEMETRY",
      nodeId: nodeIdRef.current,
      deviceLabel: deviceLabelRef.current.trim() || "Cam 1",
      zoneId: zoneIdRef.current,
      feedKind: feedKindRef.current,
      densityPct: pct,
      estimatedPpm2: ppm2,
    };

    if (dataConnRef.current?.open) {
      try {
        dataConnRef.current.send(payload);
      } catch {
        // Ignore transient data channel error
      }
    }

    if (bcRef.current) {
      try {
        bcRef.current.postMessage(payload);
      } catch {
        // Ignore channel close error
      }
    }
  }, []);

  const stopStream = useCallback(() => {
    const disconnectMsg: CameraTelemetryMessage = {
      type: "DISCONNECT",
      nodeId: nodeIdRef.current,
      deviceLabel: deviceLabelRef.current,
      zoneId: zoneIdRef.current,
      feedKind: feedKindRef.current,
      densityPct: 0,
      estimatedPpm2: 2.0,
    };

    if (dataConnRef.current?.open) {
      try {
        dataConnRef.current.send(disconnectMsg);
      } catch {}
    }
    if (bcRef.current) {
      try {
        bcRef.current.postMessage(disconnectMsg);
      } catch {}
    }

    mediaCallRef.current?.close();
    mediaCallRef.current = null;
    dataConnRef.current?.close();
    dataConnRef.current = null;
    peerRef.current?.destroy();
    peerRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    prevFrameRef.current = null;
    baseFrameRef.current = null;
    setIsStreaming(false);
    setConnState("idle");
    setStatusMessage("Camera stopped.");
  }, []);

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  const startStream = async () => {
    const cleanRoom = roomCode.trim().toUpperCase();
    if (!cleanRoom) {
      setConnState("error");
      setStatusMessage("Please enter the Room Code shown on the VayuScan dashboard.");
      return;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setConnState("error");
      setStatusMessage(
        "Camera API unavailable. Ensure you are using HTTPS (like vercel.app) or localhost."
      );
      return;
    }

    stopStream();
    setConnState("connecting");
    setStatusMessage("Connecting CCTV node to VayuScan Command…");

    try {
      const videoConstraint: MediaTrackConstraints = selectedDeviceId
        ? {
            deviceId: { exact: selectedDeviceId },
            width: { ideal: 640 },
            height: { ideal: 360 },
          }
        : {
            facingMode,
            width: { ideal: 640 },
            height: { ideal: 360 },
          };

      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraint,
        audio: false,
      });

      streamRef.current = stream;
      await refreshDevices();

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }

      setIsStreaming(true);

      // Connect PeerJS to Command Hub
      const mod = await import("peerjs");
      const PeerCtor = mod.Peer || mod.default;
      const myPeerId = `vayuscan-${nodeIdRef.current}-${Date.now().toString(
        36
      )}`;
      const hubPeerId = `vayuscan-hub-${cleanRoom}`;

      const peer = new PeerCtor(myPeerId, {
        debug: 0,
        config: {
          iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "stun:stun1.l.google.com:19302" },
          ],
        },
      });
      peerRef.current = peer;

      peer.on("open", () => {
        const call = peer.call(hubPeerId, stream, {
          metadata: {
            nodeId: nodeIdRef.current,
            deviceLabel: deviceLabelRef.current.trim() || "Cam 1",
            zoneId: zoneIdRef.current,
            feedKind: feedKindRef.current,
          },
        });
        mediaCallRef.current = call;

        const conn = peer.connect(hubPeerId, { reliable: false });
        dataConnRef.current = conn;

        conn.on("open", () => {
          setConnState("live");
          setStatusMessage(
            `Streaming Live to Room ${cleanRoom} (${initialZones[zoneIdRef.current].name})`
          );
          sendTelemetry(metrics.pct, metrics.ppm2);
        });

        conn.on("close", () => {
          setConnState("error");
          setStatusMessage(
            "Connection to dashboard closed. Tap Start / Reconnect to resume."
          );
        });
      });

      peer.on("error", (err) => {
        setConnState("error");
        setStatusMessage(
          err?.type === "peer-unavailable"
            ? `Room ${cleanRoom} not found. Verify the Room Code on the main dashboard.`
            : err?.message || "CCTV uplink error. Check network and retry."
        );
      });
    } catch (err) {
      setConnState("error");
      setStatusMessage(
        err instanceof Error
          ? err.message
          : "Camera permission denied. Allow camera access and retry."
      );
    }
  };

  // Edge CV Canvas Loop while streaming
  useEffect(() => {
    if (!isStreaming) return;
    let cancelled = false;
    let rafId = 0;
    let lastEmit = 0;

    const offscreen = document.createElement("canvas");
    offscreen.width = 96;
    offscreen.height = 54;
    const offCtx = offscreen.getContext("2d", { willReadFrequently: true });

    const loop = () => {
      if (cancelled) return;
      const video = videoRef.current;
      const displayCanvas = canvasRef.current;
      const dCtx = displayCanvas?.getContext("2d");

      if (
        video &&
        displayCanvas &&
        dCtx &&
        offCtx &&
        video.readyState >= 2
      ) {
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
          totalCenterPixels > 0 ? (activePixels / totalCenterPixels) * 100 : 0;
        smoothPctRef.current =
          smoothPctRef.current * 0.8 +
          Math.min(100, rawOccupancy * 1.45) * 0.2;

        const computedPct = forceSurgeRef.current
          ? 88
          : Math.round(smoothPctRef.current);
        const computedPpm2 = forceSurgeRef.current
          ? 6.3
          : Math.max(1.4, Number((1.4 + (computedPct / 100) * 5.6).toFixed(1)));
        const cvStatus = computeZoneStatus(computedPpm2);

        const cellW = W / cols;
        const cellH = H / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const ratio =
              cellScores[r * cols + c] / Math.max(1, cellTotals[r * cols + c]);
            if (forceSurgeRef.current || ratio > 0.45) {
              dCtx.fillStyle = "rgba(185, 28, 28, 0.34)";
              dCtx.strokeStyle = "rgba(239, 68, 68, 0.85)";
            } else if (ratio > 0.22) {
              dCtx.fillStyle = "rgba(180, 83, 9, 0.26)";
              dCtx.strokeStyle = "rgba(245, 158, 11, 0.8)";
            } else {
              dCtx.fillStyle = "rgba(21, 128, 61, 0.05)";
              dCtx.strokeStyle = "rgba(250, 248, 245, 0.15)";
            }
            dCtx.fillRect(c * cellW + 1, r * cellH + 1, cellW - 2, cellH - 2);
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
        if (now - lastEmit > 700) {
          lastEmit = now;
          setMetrics({ pct: computedPct, ppm2: computedPpm2 });
          sendTelemetry(computedPct, computedPpm2);
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [isStreaming, sendTelemetry]);

  // Immediately notify dashboard if user switches zone or feedKind while streaming
  useEffect(() => {
    if (isStreaming) {
      sendTelemetry(metrics.pct, metrics.ppm2);
    }
  }, [zoneId, feedKind, deviceLabel, isStreaming, metrics.pct, metrics.ppm2, sendTelemetry]);

  const activeStatus = computeZoneStatus(metrics.ppm2);
  const statusBadge =
    activeStatus === "critical"
      ? "bg-[#B91C1C] text-[#FAF8F5]"
      : activeStatus === "caution"
      ? "bg-[#B45309] text-[#FAF8F5]"
      : "bg-[#15803D] text-[#FAF8F5]";

  return (
    <main className="min-h-screen bg-[#F3EFEA] px-3 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto max-w-2xl space-y-4">
        {/* Top Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] px-4 py-3.5 shadow-sm">
          <div className="flex items-center gap-3">
            <VayuScanLogo />
            <div>
              <h1 className="font-serif text-xl font-bold text-[#7C2D12]">
                VayuScan CCTV Node
              </h1>
              <p className="text-xs text-[#57534E]">
                Live CCTV / Optional Drone Uplink
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#292524] px-3 py-1.5 text-xs font-bold text-[#FAF8F5] hover:bg-[#1C1917]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Command</span>
          </Link>
        </header>

        {/* Configuration Card */}
        <section className="rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] p-5 shadow-sm space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1">
                Command Room Code
              </label>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="e.g. MYS482"
                className="w-full rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#F3EFEA] px-3 py-2 font-mono text-sm font-bold uppercase text-[#1C1917] focus:border-[#7C2D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1">
                Camera Label
              </label>
              <input
                type="text"
                value={deviceLabel}
                onChange={(e) => setDeviceLabel(e.target.value)}
                placeholder="Cam 1"
                className="w-full rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#F3EFEA] px-3 py-2 text-sm font-semibold text-[#1C1917] focus:border-[#7C2D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1">
                Assigned Corridor View / Zone
              </label>
              <select
                value={zoneId}
                onChange={(e) => setZoneId(e.target.value as ZoneId)}
                className="w-full rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#F3EFEA] px-3 py-2 text-sm font-bold text-[#1C1917] focus:border-[#7C2D12] focus:outline-none"
              >
                {ROUTE_ORDER.map((id) => (
                  <option key={id} value={id}>
                    {initialZones[id].name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1">
                Unit Type
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded-lg border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0] p-1">
                <button
                  type="button"
                  onClick={() => setFeedKind("cctv")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-bold transition ${
                    feedKind === "cctv"
                      ? "bg-[#7C2D12] text-[#FAF8F5]"
                      : "text-[#1C1917]"
                  }`}
                >
                  <Cctv className="h-3.5 w-3.5" />
                  <span>CCTV Pole</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFeedKind("drone")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-bold transition ${
                    feedKind === "drone"
                      ? "bg-[#B45309] text-[#FAF8F5]"
                      : "text-[#1C1917]"
                  }`}
                >
                  <Cpu className="h-3.5 w-3.5" />
                  <span>Drone</span>
                </button>
              </div>
            </div>
          </div>

          {/* Lens / Device Picker */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#E6DDD0]/60 px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Camera className="h-4 w-4 text-[#7C2D12]" />
              <span className="text-xs font-bold text-[#1C1917]">Lens:</span>
              <button
                type="button"
                onClick={() => {
                  setSelectedDeviceId("");
                  setFacingMode("environment");
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                  !selectedDeviceId && facingMode === "environment"
                    ? "bg-[#7C2D12] text-[#FAF8F5]"
                    : "bg-[#FAF8F5] border border-[#C9BFB2] text-[#1C1917]"
                }`}
              >
                Rear Camera
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedDeviceId("");
                  setFacingMode("user");
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                  !selectedDeviceId && facingMode === "user"
                    ? "bg-[#7C2D12] text-[#FAF8F5]"
                    : "bg-[#FAF8F5] border border-[#C9BFB2] text-[#1C1917]"
                }`}
              >
                Front Camera
              </button>
            </div>

            {localDevices.length > 1 && (
              <select
                aria-label="Specific camera device"
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                className="max-w-[200px] rounded-md border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] px-2 py-1 text-xs font-semibold text-[#1C1917]"
              >
                <option value="">Auto ({facingMode})</option>
                {localDevices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            {!isStreaming ? (
              <button
                type="button"
                onClick={startStream}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#047857] px-4 py-3 text-sm font-bold text-[#FAF8F5] shadow-sm transition hover:bg-[#065F46]"
              >
                <Video className="h-4 w-4" />
                <span>Start Camera &amp; Stream to Command</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopStream}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#B91C1C] px-4 py-3 text-sm font-bold text-[#FAF8F5] shadow-sm transition hover:bg-[#991B1B]"
              >
                <Square className="h-4 w-4" />
                <span>Stop Streaming</span>
              </button>
            )}

            {isStreaming && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    baseFrameRef.current = null;
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#292524] px-3.5 py-3 text-xs font-bold text-[#FAF8F5]"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Calibrate Empty</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForceSurgeTest((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-3 text-xs font-bold text-[#FAF8F5] ${
                    forceSurgeTest ? "bg-[#B91C1C]" : "bg-[#B45309]"
                  }`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>
                    {forceSurgeTest ? "Surge Override: ON" : "Manual Surge"}
                  </span>
                </button>
              </>
            )}
          </div>

          {/* Connection Status Bar */}
          <div
            className={`flex items-center gap-2 rounded-xl border-[1.5px] px-3.5 py-2.5 text-xs font-semibold ${
              connState === "live"
                ? "border-[#15803D] bg-[#15803D]/10 text-[#15803D]"
                : connState === "error"
                ? "border-[#B91C1C] bg-[#B91C1C]/10 text-[#B91C1C]"
                : "border-[#C9BFB2] bg-[#F3EFEA] text-[#57534E]"
            }`}
          >
            <Radio className="h-4 w-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        </section>

        {/* Live CV Preview Canvas */}
        <section className="rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] p-4 shadow-sm">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-serif text-sm font-bold text-[#1C1917]">
              Local Edge CV Feed — {initialZones[zoneId].name}
            </span>
            <span
              className={`rounded-md px-2.5 py-0.5 font-mono text-xs font-bold ${statusBadge}`}
            >
              {metrics.pct}% · {metrics.ppm2.toFixed(1)} p/m²
            </span>
          </div>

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
            {!isStreaming && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                <Cctv className="mb-2 h-8 w-8 text-[#F59E0B]" />
                <p className="text-sm font-bold text-[#FAF8F5]">
                  Camera Standby
                </p>
                <p className="mt-1 text-xs text-[#D6CFC4]">
                  Tap &ldquo;Start Camera &amp; Stream to Command&rdquo; above to begin sending live video &amp; density alerts.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
