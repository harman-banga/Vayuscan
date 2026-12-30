import type { Metadata } from "next";
import { LanguageProvider } from "@/components/LanguageProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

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
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Lora:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&family=Noto+Sans+Kannada:wght@400;600;700&display=swap"
        />
        <style>{`
          :root {
            --font-lora: "Lora", Georgia, serif;
            --font-manrope: "Manrope", system-ui, sans-serif;
            --font-ibm-plex-mono: "IBM Plex Mono", monospace;
            --font-noto-kannada: "Noto Sans Kannada", sans-serif;
          }
        `}</style>
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F3EFEA] text-[#1C1917] font-sans antialiased selection:bg-[#B45309]/20 selection:text-[#7C2D12]"
      >
        <ThemeProvider>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
