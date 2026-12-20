"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type Peer from "peerjs";
import type { DataConnection, MediaConnection } from "peerjs";
import { computeZoneStatus } from "@/lib/corridor-data";
import {
  FeedKind,
  RemoteCameraNode,
  ZoneId,
} from "@/types/corridor";

export const CAMERA_SYNC_CHANNEL = "vayuscan-camera-sync";
const ROOM_STORAGE_KEY = "vayuscan_hub_room_v1";

export interface LocalVideoDevice {
  deviceId: string;
  label: string;
}

export interface CameraTelemetryMessage {
  type: "TELEMETRY" | "DISCONNECT";
  nodeId: string;
  peerId?: string;
  deviceLabel: string;
  zoneId: ZoneId;
  feedKind: FeedKind;
  densityPct: number;
  estimatedPpm2: number;
}

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "MYS";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function useMultiCameraHub(
  onZoneTelemetry: (
    zoneId: ZoneId,
    densityPct: number,
    estimatedPpm2: number,
    sourceLabel: string,
    feedKind: FeedKind,
    syncToZone: boolean
  ) => void
) {
  const [roomCode, setRoomCode] = useState<string>("");
  const [hubStatus, setHubStatus] = useState<
    "initializing" | "ready" | "error"
  >("initializing");
  const [hubError, setHubError] = useState<string | null>(null);
  const [remoteNodes, setRemoteNodes] = useState<
    Record<string, RemoteCameraNode>
  >({});
  const [localDevices, setLocalDevices] = useState<LocalVideoDevice[]>([]);

  const peerRef = useRef<Peer | null>(null);
  const onTelemetryRef = useRef(onZoneTelemetry);
  onTelemetryRef.current = onZoneTelemetry;

  // Load or create room code
  useEffect(() => {
    if (typeof window === "undefined") return;
    let stored = sessionStorage.getItem(ROOM_STORAGE_KEY);
    if (!stored) {
      stored = generateRoomCode();
      sessionStorage.setItem(ROOM_STORAGE_KEY, stored);
    }
    setRoomCode(stored);
  }, []);

  const refreshLocalDevices = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.enumerateDevices
    ) {
      return;
    }
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices
        .filter((d) => d.kind === "videoinput")
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Webcam / USB Camera ${idx + 1}`,
        }));
      setLocalDevices(videoInputs);
    } catch {
      // Ignore enumerateDevices errors in restricted contexts
    }
  }, []);

  useEffect(() => {
    refreshLocalDevices();
    if (typeof navigator !== "undefined" && navigator.mediaDevices) {
      navigator.mediaDevices.addEventListener(
        "devicechange",
        refreshLocalDevices
      );
      return () => {
        navigator.mediaDevices.removeEventListener(
          "devicechange",
          refreshLocalDevices
        );
      };
    }
  }, [refreshLocalDevices]);

  // Same-browser BroadcastChannel fallback for /camera tab sync
  useEffect(() => {
    if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
      return;
    }
    const ch = new BroadcastChannel(CAMERA_SYNC_CHANNEL);
    ch.onmessage = (event) => {
      const msg = event.data as CameraTelemetryMessage | undefined;
      if (!msg) return;
      if (msg.type === "DISCONNECT") {
        setRemoteNodes((prev) => {
          const next = { ...prev };
          delete next[msg.nodeId];
          return next;
        });
        return;
      }
      if (msg.type === "TELEMETRY") {
        const status = computeZoneStatus(msg.estimatedPpm2);
        setRemoteNodes((prev) => ({
          ...prev,
          [msg.nodeId]: {
            peerId: msg.peerId || msg.nodeId,
            nodeId: msg.nodeId,
            deviceLabel: msg.deviceLabel,
            zoneId: msg.zoneId,
            feedKind: msg.feedKind,
            densityPct: msg.densityPct,
            estimatedPpm2: msg.estimatedPpm2,
            status,
            stream: prev[msg.nodeId]?.stream ?? null,
            lastSeenAt: Date.now(),
          },
        }));
        onTelemetryRef.current(
          msg.zoneId,
          msg.densityPct,
          msg.estimatedPpm2,
          msg.deviceLabel,
          msg.feedKind,
          true
        );
      }
    };
    return () => ch.close();
  }, []);

  // PeerJS WebRTC Hub for multi-camera CCTV & drone uplinks
  useEffect(() => {
    if (!roomCode) return;
    let cancelled = false;
    let activePeer: Peer | null = null;

    const initPeer = async () => {
      try {
        setHubStatus("initializing");
        setHubError(null);
        const mod = await import("peerjs");
        const PeerCtor = mod.Peer || mod.default;
        if (cancelled) return;

        const peerId = `vayuscan-hub-${roomCode}`;
        const peer = new PeerCtor(peerId, {
          debug: 0,
          config: {
            iceServers: [
              { urls: "stun:stun.l.google.com:19302" },
              { urls: "stun:stun1.l.google.com:19302" },
            ],
          },
        });
        activePeer = peer;
        peerRef.current = peer;

        peer.on("open", () => {
          if (cancelled) return;
          setHubStatus("ready");
          setHubError(null);
        });

        peer.on("call", (call: MediaConnection) => {
          call.answer();
          const meta = (call.metadata || {}) as Partial<{
            nodeId: string;
            deviceLabel: string;
            zoneId: ZoneId;
            feedKind: FeedKind;
          }>;
          const nodeKey = meta.nodeId || call.peer;

          call.on("stream", (remoteStream: MediaStream) => {
            if (cancelled) return;
            setRemoteNodes((prev) => {
              const existing = prev[nodeKey];
              return {
                ...prev,
                [nodeKey]: {
                  peerId: call.peer,
                  nodeId: nodeKey,
                  deviceLabel:
                    meta.deviceLabel ||
                    existing?.deviceLabel ||
                    "CCTV Cam",
                  zoneId:
                    meta.zoneId || existing?.zoneId || "chamaraja-circle",
                  feedKind: meta.feedKind || existing?.feedKind || "cctv",
                  densityPct: existing?.densityPct ?? 28,
                  estimatedPpm2: existing?.estimatedPpm2 ?? 2.1,
                  status: existing?.status ?? "safe",
                  stream: remoteStream,
                  lastSeenAt: Date.now(),
                },
              };
            });
          });

          call.on("close", () => {
            setRemoteNodes((prev) => {
              const next = { ...prev };
              if (next[nodeKey]) {
                next[nodeKey] = { ...next[nodeKey], stream: null };
              }
              return next;
            });
          });
        });

        peer.on("connection", (conn: DataConnection) => {
          let boundNodeKey: string | null = null;

          conn.on("data", (raw) => {
            const msg = raw as CameraTelemetryMessage | undefined;
            if (!msg || typeof msg !== "object") return;
            boundNodeKey = msg.nodeId || conn.peer;

            if (msg.type === "DISCONNECT") {
              setRemoteNodes((prev) => {
                const next = { ...prev };
                delete next[boundNodeKey!];
                return next;
              });
              return;
            }

            if (msg.type === "TELEMETRY") {
              const status = computeZoneStatus(msg.estimatedPpm2);
              setRemoteNodes((prev) => {
                const existing = prev[boundNodeKey!];
                return {
                  ...prev,
                  [boundNodeKey!]: {
                    peerId: conn.peer,
                    nodeId: boundNodeKey!,
                    deviceLabel: msg.deviceLabel,
                    zoneId: msg.zoneId,
                    feedKind: msg.feedKind,
                    densityPct: msg.densityPct,
                    estimatedPpm2: msg.estimatedPpm2,
                    status,
                    stream: existing?.stream ?? null,
                    lastSeenAt: Date.now(),
                  },
                };
              });

              onTelemetryRef.current(
                msg.zoneId,
                msg.densityPct,
                msg.estimatedPpm2,
                msg.deviceLabel,
                msg.feedKind,
                true
              );
            }
          });

          conn.on("close", () => {
            if (boundNodeKey) {
              setRemoteNodes((prev) => {
                const next = { ...prev };
                delete next[boundNodeKey!];
                return next;
              });
            }
          });
        });

        peer.on("error", (err) => {
          if (cancelled) return;
          // If the previous tab held the same peer ID briefly, generate a fresh code
          if (err?.type === "unavailable-id") {
            const fresh = generateRoomCode();
            sessionStorage.setItem(ROOM_STORAGE_KEY, fresh);
            setRoomCode(fresh);
            return;
          }
          setHubStatus("error");
          setHubError(
            err?.message ||
              "Signaling relay busy — local cameras and offline sync remain active."
          );
        });
      } catch (err) {
        if (cancelled) return;
        setHubStatus("error");
        setHubError(
          err instanceof Error ? err.message : "Failed to initialize WebRTC hub."
        );
      }
    };

    initPeer();

    return () => {
      cancelled = true;
      if (activePeer) {
        activePeer.destroy();
        activePeer = null;
      }
      peerRef.current = null;
    };
  }, [roomCode]);

  // Periodically prune stale remote nodes (>20s without telemetry & inactive stream)
  useEffect(() => {
    const id = setInterval(() => {
      const cutoff = Date.now() - 20000;
      setRemoteNodes((prev) => {
        let changed = false;
        const next: Record<string, RemoteCameraNode> = {};
        for (const [key, node] of Object.entries(prev)) {
          const hasLiveStream = Boolean(node.stream?.active);
          if (node.lastSeenAt >= cutoff || hasLiveStream) {
            next[key] = node;
          } else {
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const regenerateRoomCode = useCallback(() => {
    const fresh = generateRoomCode();
    if (typeof window !== "undefined") {
      sessionStorage.setItem(ROOM_STORAGE_KEY, fresh);
    }
    setRemoteNodes({});
    setRoomCode(fresh);
  }, []);

  return {
    roomCode,
    hubStatus,
    hubError,
    remoteNodes,
    localDevices,
    refreshLocalDevices,
    regenerateRoomCode,
  };
}
