import React from "react";

interface VayuScanLogoProps {
  className?: string;
}

export function VayuScanLogo({ className = "" }: VayuScanLogoProps) {
  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-[42px] w-[42px] shrink-0 ${className}`}
      aria-label="VayuScan Mysuru Emblem"
    >
      {/* Warm Terracotta Badge Base with Gold Rim */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill="#7C2D12"
        stroke="#D97706"
        strokeWidth="2.5"
      />

      {/* Ornate Mysuru Cusped Palace Arch */}
      <path
        d="M12 50V29C12 22 18 18 22 15C26 12.5 30 9.5 32 7C34 9.5 38 12.5 42 15C46 18 52 22 52 29V50"
        stroke="#FDE68A"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top Kalasha / Spire Accent */}
      <circle cx="32" cy="6.5" r="2" fill="#F59E0B" />

      {/* Subtle Aerial Scan Waves inside the Arch */}
      <path
        d="M22 19.5C25 16.8 28.4 15.5 32 15.5C35.6 15.5 39 16.8 42 19.5"
        stroke="#F59E0B"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M25.5 23.2C27.5 21.5 29.7 20.6 32 20.6C34.3 20.6 36.5 21.5 38.5 23.2"
        stroke="#FDE68A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Aerial Drone / Garuda Eagle Wing Silhouette */}
      <path
        d="M15 28.5C20 26.5 25.5 27.2 29.5 30.2L32 32L34.5 30.2C38.5 27.2 44 26.5 49 28.5C45.5 31.8 41 33.4 36.2 33.4L32 36.2L27.8 33.4C23 33.4 18.5 31.8 15 28.5Z"
        fill="#FAF8F5"
      />
      {/* Drone Optical Core */}
      <circle cx="32" cy="30.5" r="2.2" fill="#D97706" />

      {/* Miniature Royal Elephant & Golden Howdah (Ambari) Crest */}
      {/* Howdah Canopy */}
      <path
        d="M27.5 39.5C27.5 37.8 29.5 36.6 32 36.6C34.5 36.6 36.5 37.8 36.5 39.5V41.5H27.5V39.5Z"
        fill="#F59E0B"
      />
      <path d="M32 34.8L33.2 36.6H30.8L32 34.8Z" fill="#FDE68A" />
      {/* Miniature Elephant Silhouette */}
      <path
        d="M23 44.5C23 42.2 25.2 41 28.2 41H36.2C38.8 41 40.6 42.6 40.8 44.8L42.5 46.2C43 46.6 43.2 47.4 42.8 48C42.3 48.6 41.4 48.5 40.9 47.9L39.6 46.6V51.5H36.8V47.5H33.5V51.5H30.8V47.5H27.6V51.5H24.8V46.2C23.7 45.8 23 45.2 23 44.5Z"
        fill="#FAF8F5"
      />
      {/* Tusk */}
      <path
        d="M40.3 46.2C41.4 46.2 42.2 45.6 42.5 44.8"
        stroke="#F59E0B"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Base Heritage Plinth Line */}
      <line
        x1="15"
        y1="54"
        x2="49"
        y2="54"
        stroke="#D97706"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
