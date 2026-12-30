"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CommandHeader, DashboardTab } from "@/components/CommandHeader";
import { CorridorMapWrapper } from "@/components/CorridorMapWrapper";
import { DispatchLog } from "@/components/DispatchLog";
import { JambooSavariBackdrop } from "@/components/JambooSavariBackdrop";
import { useLanguage } from "@/components/LanguageProvider";
import { LedNoticeBoard } from "@/components/LedNoticeBoard";
import { MultiCameraPanel } from "@/components/MultiCameraPanel";
import { useTheme } from "@/components/ThemeProvider";
import { ZoneStatusCards } from "@/components/ZoneStatusCards";
import { useCorridorState } from "@/hooks/useCorridorState";
import { useMultiCameraHub } from "@/hooks/useMultiCameraHub";
import { DEFAULT_CAMERA_SLOTS, ROUTE_ORDER } from "@/lib/corridor-data";
import { CameraSlotConfig, FeedKind, ZoneId } from "@/types/corridor";

export default function CommandDashboardPage() {
  const { t } = useLanguage();
  const { isDark } = useTheme();
  const {
    state,
    isSynced,
    simulateCrowdSurge,
    triggerAmbulanceEmergency,
    resetAllZones,
    cycleZoneDensity,
    updateZoneFromCamera,
  } = useCorridorState();

  const {
    roomCode,
    hubStatus,
    hubError,
    remoteNodes,
    localDevices,
    refreshLocalDevices,
    regenerateRoomCode,
  } = useMultiCameraHub(updateZoneFromCamera);

  const [activeTab, setActiveTab] = useState<DashboardTab>("map");
  const [cameraSlots, setCameraSlots] =
    useState<CameraSlotConfig[]>(DEFAULT_CAMERA_SLOTS);

  const handleUpdateSlot = useCallback(
    (slotId: string, patch: Partial<CameraSlotConfig>) => {
      setCameraSlots((prev) =>
        prev.map((slot) =>
          slot.slotId === slotId ? { ...slot, ...patch } : slot
        )
      );
    },
    []
  );

  const handleAddSlot = useCallback(() => {
    setCameraSlots((prev) => {
      const nextIdx = prev.length + 1;
      const nextZone = ROUTE_ORDER[(nextIdx - 1) % ROUTE_ORDER.length];
      return [
        ...prev,
        {
          slotId: `cam-slot-${Date.now()}`,
          label: `Cam ${nextIdx} · ${state.zones[nextZone].name}`,
          zoneId: nextZone,
          feedKind: "cctv",
          sourceMode: "simulated",
          localDeviceId: "",
          syncToZone: true,
        },
      ];
    });
  }, [state.zones]);

  const liveCameraZones = useMemo(() => {
    const map: Partial<Record<ZoneId, { label: string; feedKind: FeedKind }>> =
      {};
    for (const slot of cameraSlots) {
      if (slot.sourceMode === "webcam") {
        map[slot.zoneId] = { label: slot.label, feedKind: slot.feedKind };
      }
    }
    for (const remote of Object.values(remoteNodes)) {
      map[remote.zoneId] = {
        label: remote.deviceLabel,
        feedKind: remote.feedKind,
      };
    }
    return map;
  }, [cameraSlots, remoteNodes]);

  const liveCameraCount = useMemo(() => {
    const localLive = cameraSlots.filter(
      (s) => s.sourceMode === "webcam"
    ).length;
    return localLive + Object.keys(remoteNodes).length;
  }, [cameraSlots, remoteNodes]);

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#F3EFEA] px-4 py-4 sm:px-6 sm:py-5 dark:bg-[#140E0B]">
      {/* Subtle 7% Opacity Jamboo Savari Royal Elephant + Mysore Palace Watermark */}
      <JambooSavariBackdrop
        variant={isDark ? "dark" : "light"}
        opacity={isDark ? 0.08 : 0.07}
        className="fixed inset-x-0 bottom-0 z-0 h-[58vh]"
      />

      <div className="relative z-10 mx-auto flex max-w-[1560px] flex-col gap-4">
        <CommandHeader
          state={state}
          isSynced={isSynced}
          activeTab={activeTab}
          liveCameraCount={liveCameraCount}
          onTabChange={setActiveTab}
          onSimulateSurge={simulateCrowdSurge}
          onTriggerAmbulance={triggerAmbulanceEmergency}
          onResetAll={resetAllZones}
        />

        {/* Tab 1: Live Map & Multi-Camera CCTV Hub */}
        {activeTab === "map" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.45fr_1fr]">
            <CorridorMapWrapper
              state={state}
              liveCameraZones={liveCameraZones}
              onSelectOrCycleZone={cycleZoneDensity}
            />
            <MultiCameraPanel
              state={state}
              slots={cameraSlots}
              roomCode={roomCode}
              hubStatus={hubStatus}
              hubError={hubError}
              remoteNodes={remoteNodes}
              localDevices={localDevices}
              onUpdateSlot={handleUpdateSlot}
              onAddSlot={handleAddSlot}
              onLocalTelemetry={updateZoneFromCamera}
              onRefreshDevices={refreshLocalDevices}
              onRegenerateRoom={regenerateRoomCode}
            />
          </div>
        )}

        {/* Tab 2: Dedicated Spacious CCTV & Optional Drone Wall */}
        {activeTab === "wall" && (
          <MultiCameraPanel
            state={state}
            slots={cameraSlots}
            roomCode={roomCode}
            hubStatus={hubStatus}
            hubError={hubError}
            remoteNodes={remoteNodes}
            localDevices={localDevices}
            expanded
            onUpdateSlot={handleUpdateSlot}
            onAddSlot={handleAddSlot}
            onLocalTelemetry={updateZoneFromCamera}
            onRefreshDevices={refreshLocalDevices}
            onRegenerateRoom={regenerateRoomCode}
          />
        )}

        {/* Tab 3: Zones & Dispatch */}
        {activeTab === "zones" && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <ZoneStatusCards
                state={state}
                onCycleZone={cycleZoneDensity}
              />
            </div>
            <div className="xl:col-span-5">
              <DispatchLog state={state} />
            </div>
          </div>
        )}

        {/* Tab 4: Street LED Notice Board Inline Preview + New Tab Launch */}
        {activeTab === "board" && <LedNoticeBoard embedded />}

        {/* Footer with bottom-right Future Updates (/future) link */}
        <footer className="mt-2 flex items-center justify-end border-t border-[#C9BFB2]/80 pt-3 pb-1 dark:border-[#3E2E24]">
          <Link
            href="/future"
            className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5]/95 px-4 py-2 text-xs font-bold text-[#1C1917] shadow-sm transition hover:border-[#7C2D12] hover:bg-[#E6DDD0]/70 hover:text-[#7C2D12] dark:border-[#3E2E24] dark:bg-[#1F1713]/95 dark:text-[#FAF8F5] dark:hover:border-[#D97706] dark:hover:bg-[#2A1F19] dark:hover:text-[#F59E0B]"
          >
            <span>{t.futureUpdatesBtn}</span>
            <span className="rounded bg-[#B45309] px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide text-[#FAF8F5] dark:bg-[#D97706]">
              {t.futureWipBadge}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#7C2D12] dark:text-[#F59E0B]" />
          </Link>
        </footer>
      </div>
    </main>
  );
}
