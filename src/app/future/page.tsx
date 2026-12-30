import type { Metadata } from "next";
import { FuturePreviewClient } from "@/components/FuturePreviewClient";

export const metadata: Metadata = {
  title: "VayuScan — Phase 2 Future Updates Preview",
  description:
    "Phase 2 concept preview: Mysuru city-wide anonymized mobile-tower sector density mapped to an interactive hexagonal grid.",
};

export default function FuturePage() {
  return <FuturePreviewClient />;
}
