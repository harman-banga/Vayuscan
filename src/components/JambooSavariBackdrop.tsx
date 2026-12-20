import React from "react";

interface JambooSavariBackdropProps {
  variant?: "light" | "dark";
  opacity?: number;
  className?: string;
}

export function JambooSavariBackdrop({
  variant = "light",
  opacity = 0.07,
  className = "",
}: JambooSavariBackdropProps) {
  const primary = variant === "dark" ? "#F59E0B" : "#7C2D12";
  const secondary = variant === "dark" ? "#D97706" : "#9A3412";
  const accent = variant === "dark" ? "#FDE68A" : "#B45309";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      style={{ opacity }}
    >
      <svg
        viewBox="0 0 1200 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        preserveAspectRatio="xMidYMax slice"
      >
        {/* Mysore Palace Indo-Saracenic Silhouette (Background Horizon) */}
        <g stroke={secondary} strokeWidth="2.2" fill={primary} fillOpacity="0.16">
          {/* Central Palace Dome & Spire */}
          <path d="M540 245 C540 185, 575 155, 600 130 C625 155, 660 185, 660 245 Z" />
          <line x1="600" y1="130" x2="600" y2="96" strokeWidth="3" />
          <circle cx="600" cy="92" r="5" fill={accent} />

          {/* Flanking Domes & Towers */}
          <path d="M405 270 C405 225, 428 205, 445 188 C462 205, 485 225, 485 270 Z" />
          <line x1="445" y1="188" x2="445" y2="165" strokeWidth="2.5" />
          <path d="M715 270 C715 225, 738 205, 755 188 C772 205, 795 225, 795 270 Z" />
          <line x1="755" y1="188" x2="755" y2="165" strokeWidth="2.5" />

          {/* Palace Facade & Cusped Arches */}
          <rect x="260" y="245" width="680" height="235" rx="4" fillOpacity="0.1" />
          <path d="M310 480 V340 C310 315, 345 305, 360 290 C375 305, 410 315, 410 340 V480" />
          <path d="M450 480 V330 C450 300, 490 290, 510 272 C530 290, 570 300, 570 330 V480" />
          <path d="M630 480 V330 C630 300, 670 290, 690 272 C710 290, 750 300, 750 330 V480" />
          <path d="M790 480 V340 C790 315, 825 305, 840 290 C855 305, 890 315, 890 340 V480" />

          {/* Corner Minaret Pavilions */}
          <rect x="235" y="210" width="38" height="270" fillOpacity="0.14" />
          <path d="M230 210 C230 185, 245 170, 254 156 C263 170, 278 185, 278 210 Z" />
          <rect x="927" y="210" width="38" height="270" fillOpacity="0.14" />
          <path d="M922 210 C922 185, 937 170, 946 156 C955 170, 970 185, 970 210 Z" />
        </g>

        {/* Royal Jamboo Savari Elephant Carrying the Golden Howdah (Ambari) */}
        <g transform="translate(360, 70)">
          {/* Golden Howdah (Ambari) Canopy */}
          <path
            d="M170 96 C170 60, 205 38, 248 38 C291 38, 326 60, 326 96 Z"
            fill={accent}
            fillOpacity="0.45"
            stroke={accent}
            strokeWidth="3"
          />
          {/* Howdah Spire / Kalasha */}
          <path d="M248 38 L248 12" stroke={accent} strokeWidth="3.5" />
          <circle cx="248" cy="10" r="5.5" fill={accent} />
          <path d="M236 24 H260" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />

          {/* Howdah Pillars & Royal Seat */}
          <rect
            x="174"
            y="96"
            width="148"
            height="56"
            rx="6"
            fill={accent}
            fillOpacity="0.22"
            stroke={accent}
            strokeWidth="3"
          />
          <line x1="205" y1="96" x2="205" y2="152" stroke={accent} strokeWidth="3" />
          <line x1="248" y1="96" x2="248" y2="152" stroke={accent} strokeWidth="3" />
          <line x1="291" y1="96" x2="291" y2="152" stroke={accent} strokeWidth="3" />

          {/* Scalloped Howdah Skirt */}
          <path
            d="M168 152 Q186 168 205 152 Q226 168 248 152 Q270 168 291 152 Q312 168 330 152"
            stroke={accent}
            strokeWidth="3"
            fill="none"
          />

          {/* Royal Elephant Body & Procession Stride */}
          <path
            d="M104 238
               C96 196, 125 160, 174 154
               L334 154
               C374 154, 412 172, 428 206
               C440 202, 456 206, 464 220
               C474 236, 468 258, 455 270
               C472 290, 492 308, 514 300
               C528 295, 535 280, 526 270
               C518 262, 506 268, 504 276
               C514 276, 522 284, 515 294
               C502 316, 466 318, 442 292
               C434 282, 428 274, 422 266
               L412 284
               L412 406
               L368 406
               L368 318
               C352 326, 336 330, 318 330
               L318 406
               L274 406
               L274 326
               C248 330, 222 330, 198 326
               L198 406
               L154 406
               L154 316
               C132 306, 118 292, 112 276
               L92 318
               C86 326, 76 320, 80 310
               Z"
            fill={primary}
            fillOpacity="0.82"
            stroke={secondary}
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* Ceremonial Forehead Nettipattam & Ear Ornament */}
          <path
            d="M366 176 C384 176, 404 192, 412 222 C394 234, 370 232, 358 214 C354 196, 358 182, 366 176 Z"
            fill={accent}
            fillOpacity="0.35"
            stroke={accent}
            strokeWidth="2.5"
          />
          <path
            d="M420 198 C430 212, 434 228, 430 242"
            stroke={accent}
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Curved Royal Ivory Tusk */}
          <path
            d="M442 256 C468 258, 492 246, 506 226 C490 236, 468 242, 444 240 Z"
            fill={accent}
            fillOpacity="0.88"
          />

          {/* Ornate Caparisoned Cloth (Jhul) */}
          <path
            d="M150 160 H348 V276 C318 294, 282 288, 250 276 C218 288, 182 294, 150 276 Z"
            fill={accent}
            fillOpacity="0.28"
            stroke={accent}
            strokeWidth="2.5"
          />
          {/* Geometric Jhul Motifs */}
          <circle cx="204" cy="218" r="14" stroke={accent} strokeWidth="2" />
          <circle cx="249" cy="218" r="16" stroke={accent} strokeWidth="2.2" />
          <circle cx="294" cy="218" r="14" stroke={accent} strokeWidth="2" />

          {/* Ceremonial Ankle Bells */}
          <line x1="154" y1="382" x2="198" y2="382" stroke={accent} strokeWidth="3.5" />
          <line x1="274" y1="382" x2="318" y2="382" stroke={accent} strokeWidth="3.5" />
          <line x1="368" y1="382" x2="412" y2="382" stroke={accent} strokeWidth="3.5" />
        </g>

        {/* Ground Horizon Plinth */}
        <line
          x1="40"
          y1="480"
          x2="1160"
          y2="480"
          stroke={secondary}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
