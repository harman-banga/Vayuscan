"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  computeZoneStatus,
  createInitialCorridorState,
  deriveZoneCopy,
  formatTimeIST,
} from "@/lib/corridor-data";
import {
  broadcastCorridorState,
  loadPersistedCorridorState,
  STORAGE_KEY,
  SYNC_CHANNEL_NAME,
} from "@/lib/corridor-sync";
import {
  CardZoneId,
  CorridorState,
  DispatchEntry,
  ZoneId,
  ZoneStatus,
} from "@/types/corridor";

function makeLog(
  agency: DispatchEntry["agency"],
  zone: string,
  message: string,
  severity: DispatchEntry["severity"]
): DispatchEntry {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: formatTimeIST(),
    agency,
    zone,
    message,
    severity,
  };
}

export function useCorridorState() {
  const [state, setState] = useState<CorridorState>(() =>
    createInitialCorridorState()
  );
  const [isSynced, setIsSynced] = useState(false);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const lastDroneLogAtRef = useRef<number>(0);
  const lastDroneLoggedStatusRef = useRef<ZoneStatus>("safe");
  const lastZoneCameraLogRef = useRef<
    Partial<Record<ZoneId, { status: ZoneStatus; at: number }>>
  >({});

  useEffect(() => {
    const persisted = loadPersistedCorridorState();
    if (persisted) {
      setState(persisted);
    }

    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channelRef.current = channel;
      channel.onmessage = (event) => {
        if (event.data?.type === "STATE_UPDATE" && event.data.payload) {
          setState(event.data.payload as CorridorState);
        }
      };
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const next = JSON.parse(event.newValue) as CorridorState;
          if (next?.zones) {
            setState(next);
          }
        } catch {
          // Ignore malformed storage payload
        }
      }
    };

    window.addEventListener("storage", handleStorage);
    setIsSynced(true);

    return () => {
      window.removeEventListener("storage", handleStorage);
      if (channelRef.current) {
        channelRef.current.close();
        channelRef.current = null;
      }
    };
  }, []);

  const commitState = useCallback(
    (updater: (prev: CorridorState) => CorridorState) => {
      setState((prev) => {
        const next = updater(prev);
        const stamped: CorridorState = {
          ...next,
          updatedAt: Date.now(),
        };
        broadcastCorridorState(channelRef.current, stamped);
        return stamped;
      });
    },
    []
  );

  const simulateCrowdSurge = useCallback(() => {
    commitState((prev) => {
      const chamaraja = prev.zones["chamaraja-circle"];
      const kr = prev.zones["kr-circle"];
      const sayyaji = prev.zones["sayyaji-rao-road"];

      const nextChamarajaDensity = 6.4;
      const nextKrDensity = 4.3;
      const nextSayyajiDensity = 3.4;

      const newLogs: DispatchEntry[] = [
        makeLog(
          "Mysuru Police",
          "Chamaraja Circle",
          "CRITICAL SURGE (6.4 p/m²): Diverting incoming crowd to Albert Victor Parallel Lane. Heritage wall patrol dispatched.",
          "critical"
        ),
        makeLog(
          "MCC",
          "Chamaraja Circle",
          "Street LED Board #02 switched to RED DIVERSION ('Take Left Parallel Lane') via offline mesh.",
          "warning"
        ),
        makeLog(
          "Fire Services",
          "KR Circle",
          "Secondary spill-over (4.3 p/m²) monitored; rescue lane barricades locked clear.",
          "warning"
        ),
      ];

      return {
        ...prev,
        selectedBoardZone: "chamaraja-circle",
        zones: {
          ...prev.zones,
          "chamaraja-circle": {
            ...chamaraja,
            density: nextChamarajaDensity,
            trend: "rising",
            trendDelta: "+1.9/min",
            ...deriveZoneCopy(
              chamaraja.id,
              chamaraja.name,
              chamaraja.nameKn,
              nextChamarajaDensity,
              chamaraja.bypassRoadName
            ),
          },
          "kr-circle": {
            ...kr,
            density: nextKrDensity,
            trend: "rising",
            trendDelta: "+0.8/min",
            ...deriveZoneCopy(
              kr.id,
              kr.name,
              kr.nameKn,
              nextKrDensity,
              kr.bypassRoadName
            ),
          },
          "sayyaji-rao-road": {
            ...sayyaji,
            density: nextSayyajiDensity,
            trend: "rising",
            trendDelta: "+0.5/min",
            ...deriveZoneCopy(
              sayyaji.id,
              sayyaji.name,
              sayyaji.nameKn,
              nextSayyajiDensity,
              sayyaji.bypassRoadName
            ),
          },
        },
        drone: {
          ...prev.drone,
          targetZoneId: "chamaraja-circle",
          densityPct: 89,
          estimatedPpm2: nextChamarajaDensity,
          status: "critical",
          autoTriggered: true,
        },
        dispatchLogs: [...newLogs, ...prev.dispatchLogs].slice(0, 24),
      };
    });
  }, [commitState]);

  const triggerAmbulanceEmergency = useCallback(() => {
    commitState((prev) => {
      const chamarajaIsRed = prev.zones["chamaraja-circle"].status === "critical";
      const bypassMsg = chamarajaIsRed
        ? "Heat-Stroke 108 ALS routed around RED Chamaraja Circle via Albert Victor Rd → Dhanvantri Rd Green Corridor (42% faster transit)."
        : "Heat-Stroke 108 ALS Emergency Green Corridor locked along parallel bypass streets (42% faster transit to KR Hospital).";

      const newLogs: DispatchEntry[] = [
        makeLog(
          "108 Ambulance",
          "Chamaraja Circle",
          bypassMsg,
          "corridor"
        ),
        makeLog(
          "Mysuru Police",
          "Bypass Corridor",
          "Green Corridor signal hold active at 4 junctions; side-street marshals clearing path for KA09-G-1084.",
          "corridor"
        ),
        makeLog(
          "MCC",
          "Street LED Boards",
          "Priority yield banner pushed to Chamaraja & KR Circle LED signboards.",
          "warning"
        ),
      ];

      return {
        ...prev,
        ambulance: {
          ...prev.ambulance,
          active: true,
        },
        dispatchLogs: [...newLogs, ...prev.dispatchLogs].slice(0, 24),
      };
    });
  }, [commitState]);

  const resetAllZones = useCallback(() => {
    commitState((prev) => {
      const fresh = createInitialCorridorState();
      fresh.zones["mysuru-railway-station"] = {
        ...fresh.zones["mysuru-railway-station"],
        density: 2.5,
        trend: "stable",
        trendDelta: "Steady",
        ...deriveZoneCopy(
          "mysuru-railway-station",
          fresh.zones["mysuru-railway-station"].name,
          fresh.zones["mysuru-railway-station"].nameKn,
          2.5,
          fresh.zones["mysuru-railway-station"].bypassRoadName
        ),
      };

      const resetLog = makeLog(
        "Mysuru Police",
        "Corridor Wide",
        "All 7 corridor zones stabilized (<3.0 p/m²). Emergency Green Corridor stood down; LED boards restored to ROUTE CLEAR.",
        "info"
      );

      return {
        ...fresh,
        drone: {
          ...fresh.drone,
          mode: prev.drone.mode,
          densityPct: 34,
          estimatedPpm2: 2.1,
          status: "safe",
          autoTriggered: false,
        },
        selectedBoardZone: prev.selectedBoardZone,
        dispatchLogs: [resetLog, ...fresh.dispatchLogs].slice(0, 24),
      };
    });
    lastDroneLoggedStatusRef.current = "safe";
  }, [commitState]);

  const cycleZoneDensity = useCallback(
    (zoneId: ZoneId) => {
      commitState((prev) => {
        const zone = prev.zones[zoneId];
        let nextDensity = 2.2;
        let nextTrend: CorridorState["zones"][ZoneId]["trend"] = "stable";
        let nextDelta = "Steady";

        if (zone.status === "safe") {
          nextDensity = 4.1;
          nextTrend = "rising";
          nextDelta = "+0.9/min";
        } else if (zone.status === "caution") {
          nextDensity = 5.9;
          nextTrend = "rising";
          nextDelta = "+1.6/min";
        } else {
          nextDensity = 2.2;
          nextTrend = "falling";
          nextDelta = "-0.7/min";
        }

        const nextCopy = deriveZoneCopy(
          zone.id,
          zone.name,
          zone.nameKn,
          nextDensity,
          zone.bypassRoadName
        );

        const severity: DispatchEntry["severity"] =
          nextCopy.status === "critical"
            ? "critical"
            : nextCopy.status === "caution"
            ? "warning"
            : "info";

        const log = makeLog(
          "Mysuru Police",
          zone.name,
          `Manual zone override → ${nextDensity.toFixed(1)} p/m² (${nextCopy.status.toUpperCase()}). ${nextCopy.recommendedAction}.`,
          severity
        );

        return {
          ...prev,
          selectedBoardZone:
            zoneId === "chamaraja-circle" ||
            zoneId === "kr-circle" ||
            zoneId === "sayyaji-rao-road" ||
            zoneId === "mysuru-railway-station"
              ? zoneId
              : prev.selectedBoardZone,
          zones: {
            ...prev.zones,
            [zoneId]: {
              ...zone,
              density: nextDensity,
              trend: nextTrend,
              trendDelta: nextDelta,
              ...nextCopy,
            },
          },
          dispatchLogs: [log, ...prev.dispatchLogs].slice(0, 24),
        };
      });
    },
    [commitState]
  );

  const setDroneMode = useCallback(
    (mode: "simulated" | "webcam") => {
      commitState((prev) => ({
        ...prev,
        drone: {
          ...prev.drone,
          mode,
        },
      }));
    },
    [commitState]
  );

  const setSelectedBoardZone = useCallback(
    (zoneId: CardZoneId) => {
      commitState((prev) => ({
        ...prev,
        selectedBoardZone: zoneId,
      }));
    },
    [commitState]
  );

  const updateFromDroneDetection = useCallback(
    (
      densityPct: number,
      estimatedPpm2: number,
      sourceLabel: string,
      syncToZone: boolean
    ) => {
      const detectedStatus = computeZoneStatus(estimatedPpm2);

      commitState((prev) => {
        const targetId = prev.drone.targetZoneId;
        const targetZone = prev.zones[targetId];
        let nextZones = prev.zones;
        let nextLogs = prev.dispatchLogs;

        if (syncToZone) {
          const roundedDensity = Number(estimatedPpm2.toFixed(1));
          const copy = deriveZoneCopy(
            targetZone.id,
            targetZone.name,
            targetZone.nameKn,
            roundedDensity,
            targetZone.bypassRoadName
          );
          nextZones = {
            ...prev.zones,
            [targetId]: {
              ...targetZone,
              density: roundedDensity,
              trend:
                roundedDensity > targetZone.density
                  ? "rising"
                  : roundedDensity < targetZone.density
                  ? "falling"
                  : "stable",
              trendDelta:
                detectedStatus === "critical"
                  ? "+1.5/min"
                  : detectedStatus === "caution"
                  ? "+0.6/min"
                  : "Steady",
              ...copy,
            },
          };

          const now = Date.now();
          if (
            detectedStatus !== "safe" &&
            (detectedStatus !== lastDroneLoggedStatusRef.current ||
              now - lastDroneLogAtRef.current > 8000)
          ) {
            lastDroneLogAtRef.current = now;
            lastDroneLoggedStatusRef.current = detectedStatus;
            const log = makeLog(
              "Mysuru Police",
              targetZone.name,
              `${sourceLabel} CV auto-alert: ${densityPct}% center occupancy (~${roundedDensity} p/m²). ${
                detectedStatus === "critical"
                  ? "LED diversion triggered."
                  : "Caution barricade alert."
              }`,
              detectedStatus === "critical" ? "critical" : "warning"
            );
            nextLogs = [log, ...prev.dispatchLogs].slice(0, 24);
          } else if (detectedStatus === "safe") {
            lastDroneLoggedStatusRef.current = "safe";
          }
        }

        return {
          ...prev,
          zones: nextZones,
          drone: {
            ...prev.drone,
            densityPct,
            estimatedPpm2: Number(estimatedPpm2.toFixed(1)),
            status: detectedStatus,
            autoTriggered: syncToZone && detectedStatus !== "safe",
          },
          dispatchLogs: nextLogs,
        };
      });
    },
    [commitState]
  );

  const updateZoneFromCamera = useCallback(
    (
      zoneId: ZoneId,
      densityPct: number,
      estimatedPpm2: number,
      sourceLabel: string,
      feedKind: "cctv" | "drone",
      syncToZone: boolean
    ) => {
      if (!syncToZone) return;
      const detectedStatus = computeZoneStatus(estimatedPpm2);
      const roundedDensity = Number(estimatedPpm2.toFixed(1));

      commitState((prev) => {
        const targetZone = prev.zones[zoneId];
        if (!targetZone) return prev;

        const copy = deriveZoneCopy(
          targetZone.id,
          targetZone.name,
          targetZone.nameKn,
          roundedDensity,
          targetZone.bypassRoadName
        );

        let nextLogs = prev.dispatchLogs;
        const now = Date.now();
        const prevLog = lastZoneCameraLogRef.current[zoneId];

        if (
          detectedStatus !== "safe" &&
          (!prevLog ||
            prevLog.status !== detectedStatus ||
            now - prevLog.at > 9000)
        ) {
          lastZoneCameraLogRef.current[zoneId] = {
            status: detectedStatus,
            at: now,
          };
          const unitTag = feedKind === "drone" ? "DRONE" : "CCTV";
          const log = makeLog(
            "Mysuru Police",
            targetZone.name,
            `[${unitTag}] ${sourceLabel}: ${densityPct}% occupancy (~${roundedDensity} p/m²). ${
              detectedStatus === "critical"
                ? "LED diversion triggered."
                : "Caution barricade alert."
            }`,
            detectedStatus === "critical" ? "critical" : "warning"
          );
          nextLogs = [log, ...prev.dispatchLogs].slice(0, 24);
        } else if (detectedStatus === "safe") {
          lastZoneCameraLogRef.current[zoneId] = { status: "safe", at: now };
        }

        const isChamaraja = zoneId === "chamaraja-circle";

        return {
          ...prev,
          zones: {
            ...prev.zones,
            [zoneId]: {
              ...targetZone,
              density: roundedDensity,
              trend:
                roundedDensity > targetZone.density
                  ? "rising"
                  : roundedDensity < targetZone.density
                  ? "falling"
                  : "stable",
              trendDelta:
                detectedStatus === "critical"
                  ? "+1.5/min"
                  : detectedStatus === "caution"
                  ? "+0.6/min"
                  : "Steady",
              ...copy,
            },
          },
          drone: isChamaraja
            ? {
                ...prev.drone,
                densityPct,
                estimatedPpm2: roundedDensity,
                status: detectedStatus,
                autoTriggered: detectedStatus !== "safe",
              }
            : prev.drone,
          dispatchLogs: nextLogs,
        };
      });
    },
    [commitState]
  );

  return {
    state,
    isSynced,
    simulateCrowdSurge,
    triggerAmbulanceEmergency,
    resetAllZones,
    cycleZoneDensity,
    setDroneMode,
    setSelectedBoardZone,
    updateFromDroneDetection,
    updateZoneFromCamera,
  };
}
