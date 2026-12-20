import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CameraNodeClient } from "@/components/CameraNodeClient";

export const metadata: Metadata = {
  title: "VayuScan — CCTV & Drone Uplink Node",
  description:
    "Connect field CCTV cameras or optional drones to stream live corridor crowd density views to VayuScan Command.",
};

export default function CameraPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F3EFEA] p-6 font-serif text-base font-bold text-[#7C2D12]">
          Loading VayuScan Camera Node…
        </div>
      }
    >
      <CameraNodeClient />
    </Suspense>
  );
}
