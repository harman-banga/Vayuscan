import { ZoneStatus } from "@/types/corridor";

export type FutureScenario = "normal" | "chamaraja-surge" | "railway-rush";

export interface HexZoneDefinition {
  id: string;
  q: number;
  r: number;
  areaName: string;
  areaNameKn: string;
  baseDensity: number;
  chamarajaSurgeDensity?: number;
  railwayRushDensity?: number;
  towerId: string;
}

export interface HexZoneState {
  id: string;
  areaName: string;
  areaNameKn: string;
  center: [number, number];
  vertices: [number, number][];
  density: number;
  activeDevices: number;
  status: ZoneStatus;
  towerId: string;
}

export interface CellTowerSector {
  id: string;
  label: string;
  labelKn: string;
  lat: number;
  lng: number;
  azimuths: string;
  coverageNote: string;
  coverageNoteKn: string;
}

// Grid origin (southwest corner near Railway South / JLB Road)
const GRID_ORIGIN_LAT = 12.304;
const GRID_ORIGIN_LNG = 76.6452;
const HEX_RADIUS_METERS = 310;
const METERS_PER_DEG_LAT = 111320;
const METERS_PER_DEG_LNG =
  111320 * Math.cos((GRID_ORIGIN_LAT * Math.PI) / 180);

function metersToLatLng(dxMeters: number, dyMeters: number): [number, number] {
  return [
    GRID_ORIGIN_LAT + dyMeters / METERS_PER_DEG_LAT,
    GRID_ORIGIN_LNG + dxMeters / METERS_PER_DEG_LNG,
  ];
}

function computePointyHexCenterMeters(q: number, r: number): [number, number] {
  const horizStep = Math.sqrt(3) * HEX_RADIUS_METERS;
  const vertStep = 1.5 * HEX_RADIUS_METERS;
  const cx = (q + (r % 2) * 0.5) * horizStep;
  const cy = r * vertStep;
  return [cx, cy];
}

function computePointyHexVertices(
  cxMeters: number,
  cyMeters: number
): [number, number][] {
  const vertices: [number, number][] = [];
  for (let k = 0; k < 6; k++) {
    const angleRad = ((60 * k - 30) * Math.PI) / 180;
    const vx = cxMeters + HEX_RADIUS_METERS * Math.cos(angleRad);
    const vy = cyMeters + HEX_RADIUS_METERS * Math.sin(angleRad);
    vertices.push(metersToLatLng(vx, vy));
  }
  return vertices;
}

export function computeHexStatus(density: number): ZoneStatus {
  if (density > 5.0) return "critical";
  if (density >= 3.0) return "caution";
  return "safe";
}

export function estimateDevicesFromDensity(density: number, hexIndex: number): number {
  // Effective walkable street/plaza footprint per ~0.25 km² urban hex (~2,100 m²–2,600 m² active crowd belt)
  // Scaled with anonymized carrier penetration factor (~0.84 active SIMs per spectator)
  const effectiveCrowdArea = 2150 + (hexIndex % 4) * 140;
  return Math.round(density * effectiveCrowdArea * 0.84);
}

export const CELL_TOWER_SECTORS: CellTowerSector[] = [
  {
    id: "TWR-MYS-01",
    label: "Palace & Chamaraja Sector",
    labelKn: "ಅರಮನೆ ಮತ್ತು ಚಾಮರಾಜ ವಲಯ",
    lat: 12.3056,
    lng: 76.6528,
    azimuths: "0° / 120° / 240°",
    coverageNote: "Covers Mysore Palace, Chamaraja Circle & Albert Victor Rd",
    coverageNoteKn: "ಮೈಸೂರು ಅರಮನೆ, ಚಾಮರಾಜ ವೃತ್ತ ಮತ್ತು ಆಲ್ಬರ್ಟ್ ವಿಕ್ಟರ್ ರಸ್ತೆ ವ್ಯಾಪ್ತಿ",
  },
  {
    id: "TWR-MYS-02",
    label: "KR Circle & Devaraja Sector",
    labelKn: "ಕೆ.ಆರ್. ವೃತ್ತ ಮತ್ತು ದೇವರಾಜ ವಲಯ",
    lat: 12.3102,
    lng: 76.652,
    azimuths: "30° / 150° / 270°",
    coverageNote: "Covers KR Circle, Devaraja Market & Sayyaji Rao South",
    coverageNoteKn: "ಕೆ.ಆರ್. ವೃತ್ತ, ದೇವರಾಜ ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಸಯ್ಯಾಜಿ ರಾವ್ ರಸ್ತೆ ವ್ಯಾಪ್ತಿ",
  },
  {
    id: "TWR-MYS-03",
    label: "Mysuru Railway Concourse Sector",
    labelKn: "ಮೈಸೂರು ರೈಲ್ವೆ ನಿಲ್ದಾಣ ವಲಯ",
    lat: 12.3154,
    lng: 76.6472,
    azimuths: "15° / 135° / 255°",
    coverageNote: "Covers Railway Station arrivals & Irwin Rd feeder",
    coverageNoteKn: "ರೈಲ್ವೆ ನಿಲ್ದಾಣದ ಆಗಮನ ದ್ವಾರ ಮತ್ತು ಇರ್ವಿನ್ ರಸ್ತೆ ವ್ಯಾಪ್ತಿ",
  },
  {
    id: "TWR-MYS-04",
    label: "Bannimantap Terminus Sector",
    labelKn: "ಬನ್ನಿಮಂಟಪ ಮೈದಾನ ವಲಯ",
    lat: 12.3248,
    lng: 76.6534,
    azimuths: "0° / 120° / 240°",
    coverageNote: "Covers Torchlight Parade Grounds & Highway Circle",
    coverageNoteKn: "ಪಂಜಿನ ಕವಾಯತು ಮೈದಾನ ಮತ್ತು ಹೆದ್ದಾರಿ ವೃತ್ತ ವ್ಯಾಪ್ತಿ",
  },
];

export const HEX_GRID_DEFINITIONS: HexZoneDefinition[] = [
  // Row 0 — Palace & Chamaraja Circle
  {
    id: "HEX-01",
    q: 0,
    r: 0,
    areaName: "JLB Road & Dasappa Circle",
    areaNameKn: "ಜೆ.ಎಲ್.ಬಿ. ರಸ್ತೆ ಮತ್ತು ದಾಸಪ್ಪ ವೃತ್ತ",
    baseDensity: 1.7,
    chamarajaSurgeDensity: 3.8,
    towerId: "TWR-MYS-01",
  },
  {
    id: "HEX-02",
    q: 1,
    r: 0,
    areaName: "Chamaraja Circle",
    areaNameKn: "ಚಾಮರಾಜ ವೃತ್ತ",
    baseDensity: 2.3,
    chamarajaSurgeDensity: 6.1,
    towerId: "TWR-MYS-01",
  },
  {
    id: "HEX-03",
    q: 2,
    r: 0,
    areaName: "Mysore Palace Courtyard",
    areaNameKn: "ಮೈಸೂರು ಅರಮನೆ ಆವರಣ",
    baseDensity: 2.4,
    chamarajaSurgeDensity: 5.4,
    towerId: "TWR-MYS-01",
  },
  // Row 1 — KR Circle & Town Hall
  {
    id: "HEX-04",
    q: 0,
    r: 1,
    areaName: "Dhanvantri Road South",
    areaNameKn: "ಧನ್ವಂತರಿ ರಸ್ತೆ ದಕ್ಷಿಣ",
    baseDensity: 1.8,
    chamarajaSurgeDensity: 4.1,
    towerId: "TWR-MYS-01",
  },
  {
    id: "HEX-05",
    q: 1,
    r: 1,
    areaName: "KR Circle & Clock Tower",
    areaNameKn: "ಕೆ.ಆರ್. ವೃತ್ತ ಮತ್ತು ಗಡಿಯಾರ ಗೋಪುರ",
    baseDensity: 2.5,
    chamarajaSurgeDensity: 5.3,
    railwayRushDensity: 3.6,
    towerId: "TWR-MYS-02",
  },
  {
    id: "HEX-06",
    q: 2,
    r: 1,
    areaName: "Town Hall & Palace North",
    areaNameKn: "ಪುರಭವನ ಮತ್ತು ಅರಮನೆ ಉತ್ತರ",
    baseDensity: 2.1,
    chamarajaSurgeDensity: 3.5,
    towerId: "TWR-MYS-01",
  },
  // Row 2 — Devaraja Market & Sayyaji Rao Road South
  {
    id: "HEX-07",
    q: 0,
    r: 2,
    areaName: "Subbarayanakere Park",
    areaNameKn: "ಸುಬ್ಬರಾಯನಕೆರೆ ಉದ್ಯಾನ",
    baseDensity: 1.6,
    railwayRushDensity: 3.9,
    towerId: "TWR-MYS-03",
  },
  {
    id: "HEX-08",
    q: 1,
    r: 2,
    areaName: "Devaraja Market",
    areaNameKn: "ದೇವರಾಜ ಮಾರುಕಟ್ಟೆ",
    baseDensity: 2.6,
    chamarajaSurgeDensity: 3.4,
    railwayRushDensity: 5.2,
    towerId: "TWR-MYS-02",
  },
  {
    id: "HEX-09",
    q: 2,
    r: 2,
    areaName: "Sayyaji Rao Road South",
    areaNameKn: "ಸಯ್ಯಾಜಿ ರಾವ್ ರಸ್ತೆ ದಕ್ಷಿಣ",
    baseDensity: 2.2,
    railwayRushDensity: 4.4,
    towerId: "TWR-MYS-02",
  },
  // Row 3 — Mysuru Railway Station & Sayyaji Rao Mid
  {
    id: "HEX-10",
    q: 0,
    r: 3,
    areaName: "Mysuru Railway Station",
    areaNameKn: "ಮೈಸೂರು ರೈಲ್ವೆ ನಿಲ್ದಾಣ",
    baseDensity: 2.7,
    railwayRushDensity: 6.2,
    towerId: "TWR-MYS-03",
  },
  {
    id: "HEX-11",
    q: 1,
    r: 3,
    areaName: "Sayyaji Rao Road (Ayurvedic Circle)",
    areaNameKn: "ಸಯ್ಯಾಜಿ ರಾವ್ ರಸ್ತೆ (ಆಯುರ್ವೇದ ವೃತ್ತ)",
    baseDensity: 2.4,
    railwayRushDensity: 5.6,
    towerId: "TWR-MYS-02",
  },
  {
    id: "HEX-12",
    q: 2,
    r: 3,
    areaName: "Mandi Mohalla & Irwin Rd East",
    areaNameKn: "ಮಂಡಿ ಮೊಹಲ್ಲಾ ಮತ್ತು ಇರ್ವಿನ್ ರಸ್ತೆ",
    baseDensity: 1.9,
    railwayRushDensity: 3.8,
    towerId: "TWR-MYS-02",
  },
  // Row 4 — Mid-Corridor North
  {
    id: "HEX-13",
    q: 0,
    r: 4,
    areaName: "Medar Block & Railway North",
    areaNameKn: "ಮೇದಾರ್ ಬ್ಲಾಕ್ ಮತ್ತು ರೈಲ್ವೆ ಉತ್ತರ",
    baseDensity: 1.5,
    railwayRushDensity: 3.5,
    towerId: "TWR-MYS-03",
  },
  {
    id: "HEX-14",
    q: 1,
    r: 4,
    areaName: "Bamboo Bazaar & Highway Circle",
    areaNameKn: "ಬಿದಿರು ಬಜಾರ್ ಮತ್ತು ಹೆದ್ದಾರಿ ವೃತ್ತ",
    baseDensity: 2.1,
    railwayRushDensity: 4.1,
    towerId: "TWR-MYS-04",
  },
  {
    id: "HEX-15",
    q: 2,
    r: 4,
    areaName: "Lashkar Mohalla",
    areaNameKn: "ಲಷ್ಕರ್ ಮೊಹಲ್ಲಾ",
    baseDensity: 1.8,
    towerId: "TWR-MYS-04",
  },
  // Row 5 — Bannimantap Approach
  {
    id: "HEX-16",
    q: 0,
    r: 5,
    areaName: "Yadavagiri Feeder Link",
    areaNameKn: "ಯಾದವಗಿರಿ ಸಂಪರ್ಕ ರಸ್ತೆ",
    baseDensity: 1.4,
    towerId: "TWR-MYS-03",
  },
  {
    id: "HEX-17",
    q: 1,
    r: 5,
    areaName: "Bannimantap Parade Approach",
    areaNameKn: "ಬನ್ನಿಮಂಟಪ ಮೆರವಣಿಗೆ ಮಾರ್ಗ",
    baseDensity: 2.0,
    towerId: "TWR-MYS-04",
  },
  {
    id: "HEX-18",
    q: 2,
    r: 5,
    areaName: "Nelson Mandela Rd East",
    areaNameKn: "ನೆಲ್ಸನ್ ಮಂಡೇಲಾ ರಸ್ತೆ ಪೂರ್ವ",
    baseDensity: 1.7,
    towerId: "TWR-MYS-04",
  },
  // Row 6 — Bannimantap Grounds Terminus
  {
    id: "HEX-19",
    q: 1,
    r: 6,
    areaName: "Bannimantap Grounds West",
    areaNameKn: "ಬನ್ನಿಮಂಟಪ ಮೈದಾನ ಪಶ್ಚಿಮ",
    baseDensity: 1.8,
    towerId: "TWR-MYS-04",
  },
  {
    id: "HEX-20",
    q: 2,
    r: 6,
    areaName: "Bannimantap Grounds (Terminus)",
    areaNameKn: "ಬನ್ನಿಮಂಟಪ ಮೈದಾನ (ಅಂತಿಮ ನಿಲ್ದಾಣ)",
    baseDensity: 2.1,
    towerId: "TWR-MYS-04",
  },
];

export function buildHexZones(scenario: FutureScenario): HexZoneState[] {
  return HEX_GRID_DEFINITIONS.map((def, idx) => {
    const [cx, cy] = computePointyHexCenterMeters(def.q, def.r);
    const center = metersToLatLng(cx, cy);
    const vertices = computePointyHexVertices(cx, cy);

    let density = def.baseDensity;
    if (scenario === "chamaraja-surge" && def.chamarajaSurgeDensity !== undefined) {
      density = def.chamarajaSurgeDensity;
    } else if (scenario === "railway-rush" && def.railwayRushDensity !== undefined) {
      density = def.railwayRushDensity;
    }

    return {
      id: def.id,
      areaName: def.areaName,
      areaNameKn: def.areaNameKn,
      center,
      vertices,
      density,
      activeDevices: estimateDevicesFromDensity(density, idx),
      status: computeHexStatus(density),
      towerId: def.towerId,
    };
  });
}
