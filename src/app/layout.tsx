import type { Metadata } from "next";
import { IBM_Plex_Mono, Lora, Manrope, Noto_Sans_Kannada } from "next/font/google";
import { LanguageProvider } from "@/components/LanguageProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const lora = Lora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const notoKannada = Noto_Sans_Kannada({
  subsets: ["kannada"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-kannada",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VayuScan — Mysuru Dasara Jamboo Savari Command",
  description:
    "Lightweight, offline-resilient crowd safety, OpenStreetMap routing, drone density detection, 108 Green Corridor, and bilingual LED signage platform for Mysuru Dasara Jamboo Savari.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${lora.variable} ${manrope.variable} ${ibmPlexMono.variable} ${notoKannada.variable}`}
    >
      <body className="min-h-screen bg-[#F3EFEA] text-[#1C1917] font-sans antialiased selection:bg-[#B45309]/20 selection:text-[#7C2D12] dark:bg-[#140E0B] dark:text-[#FAF8F5] dark:selection:bg-[#D97706]/30 dark:selection:text-[#FAF8F5]">
        <ThemeProvider>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
