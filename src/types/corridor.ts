export type ZoneStatus = "safe" | "caution" | "critical";

export type ZoneId =
  | "mysore-palace"
  | "chamaraja-circle"
  | "kr-circle"
  | "sayyaji-rao-road"
  | "devaraja-market"
  | "mysuru-railway-station"
  | "bannimantap-grounds";

export type CardZoneId =
  | "chamaraja-circle"
  | "kr-circle"
  | "sayyaji-rao-road"
  | "mysuru-railway-station";

export type AgencyType = "Mysuru Police" | "MCC" | "108 Ambulance" | "Fire Services";

export type ArrowDirection = "clear" | "left" | "right" | "caution";

export type FeedKind = "cctv" | "drone";

export type CameraSourceMode = "simulated" | "webcam" | "remote";

export interface CameraSlotConfig {
  slotId: string;
  label: string;
  zoneId: ZoneId;
  feedKind: FeedKind;
  sourceMode: CameraSourceMode;
  localDeviceId: string;
  syncToZone: boolean;
}

export interface RemoteCameraNode {
  peerId: string;
  nodeId: string;
  deviceLabel: string;
  zoneId: ZoneId;
  feedKind: FeedKind;
  densityPct: number;
  estimatedPpm2: number;
  status: ZoneStatus;
  stream: MediaStream | null;
  lastSeenAt: number;
}

export interface AmenityInfo {
  waterMeters: number;
  restroomMeters: number;
  firstAidMeters: number;
  directionHint: string;
  directionHintKn: string;
}

export interface CorridorZone {
  id: ZoneId;
  name: string;
  nameKn: string;
  kmMark: number;
  lat: number;
  lng: number;
  density: number; // persons per m²
  trend: "rising" | "stable" | "falling";
  trendDelta: string;
  status: ZoneStatus;
  recommendedAction: string;
  heritageAlert: string;
  arrowDirection: ArrowDirection;
  ledHeadlineEn: string;
  ledHeadlineKn: string;
  ledSubtextEn: string;
  ledSubtextKn: string;
  bypassRoadName: string;
  amenities: AmenityInfo;
}

export interface AmbulanceEmergencyState {
  active: boolean;
  unitId: string;
  caseDescription: string;
  originZone: string;
  destination: string;
  bypassRoute: string;
  timeSavedPct: number;
  etaBypassMin: number;
  etaMainMin: number;
}

export interface DispatchEntry {
  id: string;
  timestamp: string;
  agency: AgencyType;
  zone: string;
  message: string;
  severity: "info" | "warning" | "critical" | "corridor";
}

export interface DroneTelemetry {
  mode: "simulated" | "webcam";
  targetZoneId: CardZoneId;
  densityPct: number;
  estimatedPpm2: number;
  status: ZoneStatus;
  autoTriggered: boolean;
}

export interface CorridorState {
  version: number;
  updatedAt: number;
  selectedBoardZone: CardZoneId;
  zones: Record<ZoneId, CorridorZone>;
  ambulance: AmbulanceEmergencyState;
  drone: DroneTelemetry;
  dispatchLogs: DispatchEntry[];
}
