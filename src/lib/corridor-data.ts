import {
  CameraSlotConfig,
  CardZoneId,
  CorridorState,
  CorridorZone,
  DispatchEntry,
  ZoneId,
  ZoneStatus,
} from "@/types/corridor";

export const DEFAULT_CAMERA_SLOTS: CameraSlotConfig[] = [
  {
    slotId: "cam-slot-1",
    label: "Cam 1 · Chamaraja Circle",
    zoneId: "chamaraja-circle",
    feedKind: "cctv",
    sourceMode: "simulated",
    localDeviceId: "",
    syncToZone: true,
  },
  {
    slotId: "cam-slot-2",
    label: "Cam 2 · KR Circle",
    zoneId: "kr-circle",
    feedKind: "cctv",
    sourceMode: "simulated",
    localDeviceId: "",
    syncToZone: true,
  },
  {
    slotId: "cam-slot-3",
    label: "Cam 3 · Sayyaji Rao Road",
    zoneId: "sayyaji-rao-road",
    feedKind: "cctv",
    sourceMode: "simulated",
    localDeviceId: "",
    syncToZone: true,
  },
  {
    slotId: "cam-slot-4",
    label: "Cam 4 · Mysuru Railway Station",
    zoneId: "mysuru-railway-station",
    feedKind: "cctv",
    sourceMode: "simulated",
    localDeviceId: "",
    syncToZone: true,
  },
];

export const ROUTE_ORDER: ZoneId[] = [
  "mysore-palace",
  "chamaraja-circle",
  "kr-circle",
  "sayyaji-rao-road",
  "devaraja-market",
  "mysuru-railway-station",
  "bannimantap-grounds",
];

export const CARD_ZONE_IDS: CardZoneId[] = [
  "chamaraja-circle",
  "kr-circle",
  "sayyaji-rao-road",
  "mysuru-railway-station",
];

export function computeZoneStatus(density: number): ZoneStatus {
  if (density > 5.0) return "critical";
  if (density >= 3.0) return "caution";
  return "safe";
}

export function computeOverallStatus(state: CorridorState): ZoneStatus {
  const statuses = ROUTE_ORDER.map((id) => state.zones[id].status);
  if (statuses.includes("critical")) return "critical";
  if (statuses.includes("caution") || state.ambulance.active) return "caution";
  return "safe";
}

export function formatTimeIST(date: Date = new Date()): string {
  return date.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function deriveZoneCopy(
  zoneId: ZoneId,
  name: string,
  nameKn: string,
  density: number,
  bypassRoadName: string
): Pick<
  CorridorZone,
  | "status"
  | "recommendedAction"
  | "heritageAlert"
  | "arrowDirection"
  | "ledHeadlineEn"
  | "ledHeadlineKn"
  | "ledSubtextEn"
  | "ledSubtextKn"
> {
  const status = computeZoneStatus(density);

  if (status === "critical") {
    return {
      status,
      recommendedAction: `Divert to ${bypassRoadName} · Deploy 12 Police & Open LED Sign`,
      heritageAlert: "Alert: Spectators climbing heritage walls near archways",
      arrowDirection: "left",
      ledHeadlineEn: "TAKE LEFT PARALLEL LANE",
      ledHeadlineKn: "ಎಡ ಪರ್ಯಾಯ ರಸ್ತೆ ಬಳಸಿ",
      ledSubtextEn: `${name} Overcrowded — Divert to ${bypassRoadName}`,
      ledSubtextKn: `${nameKn}ದಲ್ಲಿ ತೀವ್ರ ಜನದಟ್ಟಣೆ — ಪರ್ಯಾಯ ರಸ್ತೆಗೆ ತಿರುಗಿ`,
    };
  }

  if (status === "caution") {
    return {
      status,
      recommendedAction: `Hold surge at entry barricades · Keep ${bypassRoadName} open`,
      heritageAlert: "Monitor parapet walls & avenue trees for climbing",
      arrowDirection: "caution",
      ledHeadlineEn: "PROCEED SLOWLY · USE SIDE LANE",
      ledHeadlineKn: "ನಿಧಾನವಾಗಿ ಸಾಗಿ · ಪಕ್ಕದ ದಾರಿ ಬಳಸಿ",
      ledSubtextEn: `${name} Filling Fast — Follow Police Barricade Lanes`,
      ledSubtextKn: `${nameKn} ಜನಸಂದಣಿ ಹೆಚ್ಚುತ್ತಿದೆ — ಬ್ಯಾರಿಕೇಡ್ ಮಾರ್ಗ ಅನುಸರಿಸಿ`,
    };
  }

  return {
    status,
    recommendedAction:
      zoneId === "mysuru-railway-station"
        ? "Platform exit staggered · Shuttle buses clear"
        : "Normal procession flow · Maintain routine patrol",
    heritageAlert: "Perimeter clear · No wall/tree climbing detected",
    arrowDirection: "clear",
    ledHeadlineEn: "ROUTE CLEAR",
    ledHeadlineKn: "ಮಾರ್ಗ ಮುಕ್ತವಾಗಿದೆ",
    ledSubtextEn: `${name} Safe for Spectators — Proceed Ahead`,
    ledSubtextKn: `${nameKn} ಸುರಕ್ಷಿತವಾಗಿದೆ — ಮುಂದೆ ಸಾಗಿ`,
  };
}

function makeZone(
  id: ZoneId,
  name: string,
  nameKn: string,
  kmMark: number,
  lat: number,
  lng: number,
  density: number,
  trend: CorridorZone["trend"],
  trendDelta: string,
  bypassRoadName: string,
  amenities: CorridorZone["amenities"]
): CorridorZone {
  return {
    id,
    name,
    nameKn,
    kmMark,
    lat,
    lng,
    density,
    trend,
    trendDelta,
    bypassRoadName,
    amenities,
    ...deriveZoneCopy(id, name, nameKn, density, bypassRoadName),
  };
}

export function createInitialDispatchLogs(): DispatchEntry[] {
  return [
    {
      id: "log-init-1",
      timestamp: "14:12:04",
      agency: "Mysuru Police",
      zone: "Corridor Wide",
      message: "6,300+ personnel deployed across 5-km Jamboo Savari spine. Offline LoRa/Mesh LED sync active.",
      severity: "info",
    },
    {
      id: "log-init-2",
      timestamp: "14:14:22",
      agency: "MCC",
      zone: "Sayyaji Rao Road",
      message: "14 LED street boards verified; drinking water & mobile restroom kiosks stocked.",
      severity: "info",
    },
    {
      id: "log-init-3",
      timestamp: "14:16:40",
      agency: "108 Ambulance",
      zone: "Chamaraja Circle",
      message: "ALS Unit KA09-G-1084 on standby at Albert Victor Rd bypass pocket.",
      severity: "info",
    },
    {
      id: "log-init-4",
      timestamp: "14:18:10",
      agency: "Fire Services",
      zone: "Mysuru Railway Station",
      message: "Station concourse exits clear; 106k daily passenger wave staggered via Irwin Rd.",
      severity: "info",
    },
  ];
}

export function createInitialCorridorState(): CorridorState {
  const zones: Record<ZoneId, CorridorZone> = {
    "mysore-palace": makeZone(
      "mysore-palace",
      "Mysore Palace",
      "ಮೈಸೂರು ಅರಮನೆ",
      0.0,
      12.3052,
      76.6552,
      2.4,
      "stable",
      "Steady",
      "Albert Victor Rd",
      {
        waterMeters: 60,
        restroomMeters: 110,
        firstAidMeters: 50,
        directionHint: "Balmuri Gate East",
        directionHintKn: "ಬಲಮುರಿ ದ್ವಾರ ಪೂರ್ವ",
      }
    ),
    "chamaraja-circle": makeZone(
      "chamaraja-circle",
      "Chamaraja Circle",
      "ಚಾಮರಾಜ ವೃತ್ತ",
      0.9,
      12.3046,
      76.6512,
      2.3,
      "stable",
      "+0.1/min",
      "Albert Victor Parallel Lane",
      {
        waterMeters: 100,
        restroomMeters: 150,
        firstAidMeters: 80,
        directionHint: "Left Parallel Lane",
        directionHintKn: "ಎಡ ಪರ್ಯಾಯ ರಸ್ತೆ",
      }
    ),
    "kr-circle": makeZone(
      "kr-circle",
      "KR Circle",
      "ಕೆ.ಆರ್. ವೃತ್ತ",
      1.6,
      12.3082,
      76.6531,
      2.6,
      "stable",
      "+0.2/min",
      "Dhanvantri Rd Bypass",
      {
        waterMeters: 90,
        restroomMeters: 140,
        firstAidMeters: 75,
        directionHint: "Clock Tower South",
        directionHintKn: "ಗಡಿಯಾರ ಗೋಪುರ ದಕ್ಷಿಣ",
      }
    ),
    "sayyaji-rao-road": makeZone(
      "sayyaji-rao-road",
      "Sayyaji Rao Road",
      "ಸಯ್ಯಾಜಿ ರಾವ್ ರಸ್ತೆ",
      2.5,
      12.3130,
      76.6525,
      2.4,
      "stable",
      "Steady",
      "New Sayyaji Rao Parallel Rd",
      {
        waterMeters: 85,
        restroomMeters: 130,
        firstAidMeters: 95,
        directionHint: "East Heritage Arcade",
        directionHintKn: "ಪೂರ್ವ ಮಾರ್ಗ",
      }
    ),
    "devaraja-market": makeZone(
      "devaraja-market",
      "Devaraja Market",
      "ದೇವರಾಜ ಮಾರುಕಟ್ಟೆ",
      3.1,
      12.3108,
      76.6510,
      2.7,
      "stable",
      "+0.1/min",
      "Dhanvantri Rd Bypass",
      {
        waterMeters: 70,
        restroomMeters: 120,
        firstAidMeters: 90,
        directionHint: "Market West Gate",
        directionHintKn: "ಮಾರುಕಟ್ಟೆ ಪಶ್ಚಿಮ ದ್ವಾರ",
      }
    ),
    "mysuru-railway-station": makeZone(
      "mysuru-railway-station",
      "Mysuru Railway Station",
      "ಮೈಸೂರು ರೈಲ್ವೆ ನಿಲ್ದಾಣ",
      3.9,
      12.3156,
      76.6458,
      3.2,
      "rising",
      "+0.4/min",
      "Irwin Rd Feeder",
      {
        waterMeters: 50,
        restroomMeters: 70,
        firstAidMeters: 60,
        directionHint: "Main Concourse Exit",
        directionHintKn: "ಮುಖ್ಯ ನಿಲ್ದಾಣ ದ್ವಾರ",
      }
    ),
    "bannimantap-grounds": makeZone(
      "bannimantap-grounds",
      "Bannimantap Grounds",
      "ಬನ್ನಿಮಂಟಪ ಮೈದಾನ",
      5.0,
      12.3270,
      76.6538,
      1.9,
      "stable",
      "Steady",
      "Highway Service Lane",
      {
        waterMeters: 110,
        restroomMeters: 160,
        firstAidMeters: 100,
        directionHint: "Torchlight Gate 2",
        directionHintKn: "ಪಂಜಿನ ಕವಾಯತು ದ್ವಾರ ೨",
      }
    ),
  };

  return {
    version: 1,
    updatedAt: 0,
    selectedBoardZone: "chamaraja-circle",
    zones,
    ambulance: {
      active: false,
      unitId: "108-KA09-G-1084",
      caseDescription: "Heat-Stroke Critical Patient",
      originZone: "Chamaraja Circle",
      destination: "KR Hospital Trauma Center",
      bypassRoute: "Albert Victor Rd → Dhanvantri Rd Green Bypass",
      timeSavedPct: 42,
      etaBypassMin: 4.5,
      etaMainMin: 7.8,
    },
    drone: {
      mode: "simulated",
      targetZoneId: "chamaraja-circle",
      densityPct: 38,
      estimatedPpm2: 2.3,
      status: "safe",
      autoTriggered: false,
    },
    dispatchLogs: createInitialDispatchLogs(),
  };
}
