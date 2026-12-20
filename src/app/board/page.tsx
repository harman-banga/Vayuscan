import type { Metadata } from "next";
import { LedNoticeBoard } from "@/components/LedNoticeBoard";

export const metadata: Metadata = {
  title: "VayuScan — Street Digital LED Notice Board",
  description:
    "High-contrast bilingual (English & Kannada) outdoor LED signage synced offline with VayuScan Command.",
};

export default function BoardPage() {
  return <LedNoticeBoard />;
}
