"use client";

import dynamic from "next/dynamic";
import React from "react";
import { HexZoneState } from "@/lib/future-hex-data";

interface FutureHexMapWrapperProps {
  hexZones: HexZoneState[];
}

const DynamicFutureHexMap = dynamic(() => import("./FutureHexMap"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[560px] flex-col items-center justify-center rounded-2xl border-[1.5px] border-[#C9BFB2] bg-[#FAF8F5] p-6 text-center dark:border-[#3E2E24] dark:bg-[#1F1713]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C9BFB2] border-t-[#7C2D12] dark:border-[#3E2E24] dark:border-t-[#F59E0B]" />
      <p className="mt-3 font-serif text-base font-bold text-[#1C1917] dark:text-[#FAF8F5]">
        Loading Phase 2 Hexagonal Density Grid…
      </p>
      <p className="mt-1 font-mono text-xs text-[#57534E] dark:text-[#C8BEB3]">
        Mysuru Jamboo Savari Spine · OpenStreetMap
      </p>
    </div>
  ),
});

export function FutureHexMapWrapper({ hexZones }: FutureHexMapWrapperProps) {
  return <DynamicFutureHexMap hexZones={hexZones} />;
}
