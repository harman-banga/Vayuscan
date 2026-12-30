import {
  AgencyType,
  CorridorZone,
  DispatchEntry,
  FeedKind,
  ZoneId,
  ZoneStatus,
} from "@/types/corridor";

export type LanguageMode = "default" | "en" | "kn";

export const LANG_STORAGE_KEY = "vayuscan_lang";

export interface UIStrings {
  brandTitle: string;
  brandSubtitle: string;
  corridorStats: string;
  statusSafe: string;
  statusCaution: string;
  statusCritical: string;
  tabMap: string;
  tabWall: string;
  tabLiveBadge: string;
  tabZones: string;
  tabBoard: string;
  openBoardTitle: string;
  controlsLabel: string;
  btnSurge: string;
  btnAmbulance: string;
  btnReset: string;
  syncActive: string;
  syncConnecting: string;
  // Map
  mapTitle: string;
  mapSubtitle: string;
  legendSafe: string;
  legendCaution: string;
  legendSurge: string;
  legendBypass: string;
  btnFitRoute: string;
  btnGoogleMaps: string;
  greenCorridorActive: string;
  fasterTransit: string;
  cycleStatusPrefix: string;
  cycleStatusSuffix: string;
  densityLabel: string;
  // MultiCameraPanel & Tiles
  camPanelTitle: string;
  camPanelSubtitle: string;
  roomLabel: string;
  cctvsLive: string;
  addCctvUplink: string;
  hideCctvUplink: string;
  addFeedTile: string;
  qrHeading: string;
  qrAlt: string;
  qrDescPrefix: string;
  qrDescMid: string;
  qrDescSuffix: string;
  preAssignView: string;
  unitFixedCctv: string;
  unitAerialDrone: string;
  copyCctvLink: string;
  copiedLink: string;
  openCameraNode: string;
  detectWebcams: string;
  newRoomCode: string;
  sourceCorridorCctv: string;
  sourceLocalWebcam: string;
  sourceLiveUplink: string;
  switchToDrone: string;
  switchToCctv: string;
  badgeDrone: string;
  badgeSurge: string;
  badgeCaution: string;
  badgeSafe: string;
  awaitingUplinkPrefix: string;
  telemetryLinked: string;
  telemetryLinkedSub: string;
  awaitingUplinkSub: string;
  linkCctvFeed: string;
  webcamUnavailable: string;
  useCorridorCctv: string;
  defaultCamera: string;
  liveCamLabel: string;
  calibrateBtn: string;
  occLabel: string;
  autoAlertLabel: string;
  // Zones & Dispatch
  zonesTitle: string;
  zonesSubtitle: string;
  zonesHint: string;
  personsPerM2: string;
  waterLabel: string;
  wcLabel: string;
  firstAidLabel: string;
  dispatchTitle: string;
  dispatchSubtitle: string;
  openLedBoardBtn: string;
  filterAll: string;
  // LED Board
  cmdBack: string;
  boardSyncActive: string;
  boardSyncInit: string;
  ledBoardNodeLabel: string;
  openFullscreenBoard: string;
  fullscreenBtn: string;
  exitFullscreenBtn: string;
  boardTopBanner: string;
  boardDensityIst: string;
  boardStatusSurge: string;
  boardStatusCaution: string;
  boardStatusSafe: string;
  boardAmbulanceBanner: string;
  boardHeritageWarning: string;
  boardWaterTitle: string;
  boardRestroomsTitle: string;
  boardFirstAidTitle: string;
  boardFirstAidSub: string;
  // Future Updates & /future Preview Page
  futureUpdatesBtn: string;
  futureWipBadge: string;
  futureBackToDashboard: string;
  futurePhasePill: string;
  futureIntroTitle: string;
  futureIntroDesc: string;
  futureControlsLabel: string;
  futureBtnChamarajaSurge: string;
  futureBtnRailwayRush: string;
  futureBtnReset: string;
  futureTelecomBadge: string;
  futureMapTitle: string;
  futureMapSubtitle: string;
  futureLegendSafe: string;
  futureLegendCaution: string;
  futureLegendCritical: string;
  futureLegendTower: string;
  futureHexIdLabel: string;
  futureAreaNameLabel: string;
  futureDevicesLabel: string;
  futureDevicesUnit: string;
  futureStatusLabel: string;
  futurePrimarySourceLabel: string;
  futurePrimarySourceValue: string;
  futureSectorLabel: string;
  futureClickHexHint: string;
  futureSummaryHexes: string;
  futureSummaryDevices: string;
  futureSummaryPeak: string;
  futureRoadmapTitle: string;
  futureRoadmapSubtitle: string;
  futurePhase1Title: string;
  futurePhase1Tag: string;
  futurePhase1Desc: string;
  futurePhase2Title: string;
  futurePhase2Tag: string;
  futurePhase2Desc: string;
  futurePhase3Title: string;
  futurePhase3Tag: string;
  futurePhase3Desc: string;
}

const EN_STRINGS: UIStrings = {
  brandTitle: "VayuScan",
  brandSubtitle: "Mysuru Dasara Crowd & Corridor Bridge",
  corridorStats: "5-km Heritage Spine · 1.5M Visitors · 6,300+ Police",
  statusSafe: "CORRIDOR SAFE",
  statusCaution: "CAUTION",
  statusCritical: "CRITICAL SURGE",
  tabMap: "Live Map & Cameras",
  tabWall: "CCTV & Drone Wall",
  tabLiveBadge: "LIVE",
  tabZones: "Zones & Dispatch",
  tabBoard: "Open Street LED Board",
  openBoardTitle: "Open /board in new tab",
  controlsLabel: "Command Controls",
  btnSurge: "Simulate Surge: Chamaraja Circle",
  btnAmbulance: "Trigger 108 Ambulance Emergency",
  btnReset: "Reset Normal",
  syncActive: "Offline BroadcastChannel Sync Active (/ ↔ /board)",
  syncConnecting: "Connecting local sync...",
  mapTitle: "5-km Mysuru Jamboo Savari Street Map",
  mapSubtitle:
    "Mysore Palace (12.3052, 76.6552) → Bannimantap Grounds (12.3270, 76.6538)",
  legendSafe: "Safe (<3)",
  legendCaution: "Caution (3–5)",
  legendSurge: "Surge (>5)",
  legendBypass: "108 Bypass",
  btnFitRoute: "Fit 5-km Route",
  btnGoogleMaps: "Open Bypass in Google Maps",
  greenCorridorActive: "Emergency Green Corridor Active:",
  fasterTransit: "FASTER TRANSIT",
  cycleStatusPrefix: "Cycle",
  cycleStatusSuffix: "Status",
  densityLabel: "Density",
  camPanelTitle: "Multi-Camera CCTV & Drone Grid",
  camPanelSubtitle:
    "Live corridor CCTV feeds (Cam 1–4) with optional aerial drone uplink",
  roomLabel: "Room:",
  cctvsLive: "CCTVs Live",
  addCctvUplink: "Add CCTV Uplink",
  hideCctvUplink: "Hide CCTV Uplink",
  addFeedTile: "Add Feed Tile",
  qrHeading: "Link External CCTV / Drone Camera Node",
  qrAlt: "Scan QR to open VayuScan CCTV Node",
  qrDescPrefix: "Scan this QR code on a field camera terminal (or open",
  qrDescMid: "with room",
  qrDescSuffix: ") to stream to its assigned corridor view:",
  preAssignView: "Pre-assign View:",
  unitFixedCctv: "Fixed CCTV Pole",
  unitAerialDrone: "Aerial Drone",
  copyCctvLink: "Copy CCTV Link",
  copiedLink: "Copied Link",
  openCameraNode: "Open /camera Node",
  detectWebcams: "Detect Webcams",
  newRoomCode: "New Room Code",
  sourceCorridorCctv: "Corridor CCTV",
  sourceLocalWebcam: "Local Webcam",
  sourceLiveUplink: "Live CCTV Uplink",
  switchToDrone: "Switch Drone",
  switchToCctv: "Switch CCTV",
  badgeDrone: "Drone",
  badgeSurge: "SURGE",
  badgeCaution: "CAUTION",
  badgeSafe: "SAFE",
  awaitingUplinkPrefix: "Awaiting",
  telemetryLinked: "Telemetry Linked",
  telemetryLinkedSub: "Receiving live crowd telemetry via CCTV uplink",
  awaitingUplinkSub: "Connect camera feed via /camera to stream this angle",
  linkCctvFeed: "Link CCTV Feed",
  webcamUnavailable: "Webcam Unavailable",
  useCorridorCctv: "Use Simulated Feed",
  defaultCamera: "Default Camera",
  liveCamLabel: "Live Cam",
  calibrateBtn: "Calibrate",
  occLabel: "occ",
  autoAlertLabel: "Auto-Alert",
  zonesTitle: "Critical Bottleneck Zones & Amenities",
  zonesSubtitle:
    "Live density metrics, heritage perimeter watch, and street-level utility distances",
  zonesHint: "Click any card to cycle Safe → Caution → Surge",
  personsPerM2: "persons / m²",
  waterLabel: "Water",
  wcLabel: "WC",
  firstAidLabel: "First-Aid",
  dispatchTitle: "Inter-Departmental Dispatch Log",
  dispatchSubtitle:
    "Unified bridge across Mysuru Police, MCC, 108 Ambulance & Fire Services",
  openLedBoardBtn: "Open Street LED Board",
  filterAll: "All",
  cmdBack: "Command (/)",
  boardSyncActive: "LIVE LOCAL SYNC · ZERO INTERNET REQUIRED",
  boardSyncInit: "INITIALIZING LED NODE...",
  ledBoardNodeLabel: "LED Board Node:",
  openFullscreenBoard: "Open Fullscreen /board Tab",
  fullscreenBtn: "Fullscreen",
  exitFullscreenBtn: "Exit",
  boardTopBanner: "VayuScan · Mysuru Dasara Jamboo Savari",
  boardDensityIst: "Crowd Density · IST",
  boardStatusSurge: "CROWD SURGE",
  boardStatusCaution: "CAUTION",
  boardStatusSafe: "SAFE",
  boardAmbulanceBanner:
    "YIELD FOR 108 AMBULANCE — CLEAR CENTER & BYPASS LANE",
  boardHeritageWarning: "Do NOT climb heritage walls or trees",
  boardWaterTitle: "Drinking Water",
  boardRestroomsTitle: "Restrooms",
  boardFirstAidTitle: "First-Aid Booth",
  boardFirstAidSub: "108 Point",
  futureUpdatesBtn: "Future Updates",
  futureWipBadge: "WIP",
  futureBackToDashboard: "Back to Dashboard",
  futurePhasePill: "PHASE 2 PREVIEW • STILL IN PLANNING",
  futureIntroTitle:
    "Future Update: City-Wide Mobile Tower Density & Hexagonal Zones",
  futureIntroDesc:
    "While Phase 1 (current live demo) handles tight choke points via CCTV/webcam feeds, this preview explores scaling VayuScan across all of Mysuru using anonymized telecom tower density — with zero new street hardware.",
  futureControlsLabel: "Phase 2 Simulation",
  futureBtnChamarajaSurge: "Simulate Mobile Surge (Chamaraja Hex)",
  futureBtnRailwayRush: "Simulate Peak Railway Rush",
  futureBtnReset: "Reset Normal",
  futureTelecomBadge: "SIMULATED TELECOM API (Demo Data)",
  futureMapTitle: "Mysuru Hexagonal Telecom Density Grid (5-km Corridor)",
  futureMapSubtitle:
    "Click any hexagon to inspect anonymized mobile-tower sector density along the Jamboo Savari spine",
  futureLegendSafe: "Safe (<3 p/m²)",
  futureLegendCaution: "Caution (3–5 p/m²)",
  futureLegendCritical: "Critical (>5 p/m²)",
  futureLegendTower: "Cell Tower Sector",
  futureHexIdLabel: "Hex Zone ID",
  futureAreaNameLabel: "Area Name",
  futureDevicesLabel: "Simulated Active Devices",
  futureDevicesUnit: "devices",
  futureStatusLabel: "Status",
  futurePrimarySourceLabel: "Primary Source",
  futurePrimarySourceValue: "Anonymized Cell Tower Sector",
  futureSectorLabel: "Tower Sector",
  futureClickHexHint: "Click any hexagon on the map to inspect zone telemetry",
  futureSummaryHexes: "Active Hex Zones",
  futureSummaryDevices: "Simulated Corridor Devices",
  futureSummaryPeak: "Peak Hex Density",
  futureRoadmapTitle: "VayuScan 3-Phase Scaling Roadmap",
  futureRoadmapSubtitle:
    "From zero-cost street choke-point cameras to city-wide anonymized telecom grids",
  futurePhase1Title: "Phase 1 (Built Now — Live Demo)",
  futurePhase1Tag: "LIVE NOW",
  futurePhase1Desc:
    "Choke-point CCTV/webcam density, Mysuru command map, 108 Green-Corridor routing, bilingual /board LED display.",
  futurePhase2Title: "Phase 2 (Planning — This Preview)",
  futurePhase2Tag: "IN PLANNING",
  futurePhase2Desc:
    "Anonymized mobile-tower sector density mapped to hexagonal zones for zero-hardware city-wide scaling.",
  futurePhase3Title: "Phase 3 (Future — Year 2)",
  futurePhase3Tag: "YEAR 2",
  futurePhase3Desc:
    "Optional drone-feed integration at extreme crowd bottlenecks.",
};

const KN_STRINGS: UIStrings = {
  brandTitle: "ವಾಯುಸ್ಕ್ಯಾನ್",
  brandSubtitle: "ಮೈಸೂರು ದಸರಾ ಜನಸಂದಣಿ ಮತ್ತು ಮಾರ್ಗ ಸೇತು",
  corridorStats: "5 ಕಿ.ಮೀ. ಪಾರಂಪರಿಕ ಮಾರ್ಗ · 1.5M ಭಕ್ತರು · 6,300+ ಪೊಲೀಸರು",
  statusSafe: "ಮಾರ್ಗ ಸುರಕ್ಷಿತ",
  statusCaution: "ಎಚ್ಚರಿಕೆ",
  statusCritical: "ತೀವ್ರ ಜನದಟ್ಟಣೆ",
  tabMap: "ನೇರ ನಕ್ಷೆ ಮತ್ತು ಕ್ಯಾಮೆರಾ",
  tabWall: "ಸಿಸಿಟಿವಿ ಮತ್ತು ಡ್ರೋನ್ ಗೋಡೆ",
  tabLiveBadge: "ನೇರ",
  tabZones: "ವಲಯಗಳು ಮತ್ತು ರವಾನೆ",
  tabBoard: "ರಸ್ತೆ ಎಲ್‌ಇಡಿ ಫಲಕ ತೆರೆಯಿರಿ",
  openBoardTitle: "ಹೊಸ ಟ್ಯಾಬ್‌ನಲ್ಲಿ /board ತೆರೆಯಿರಿ",
  controlsLabel: "ನಿಯಂತ್ರಣ ಫಲಕ",
  btnSurge: "ಜನದಟ್ಟಣೆ ಪರೀಕ್ಷೆ: ಚಾಮರಾಜ ವೃತ್ತ",
  btnAmbulance: "108 ಆಂಬ್ಯುಲೆನ್ಸ್ ತುರ್ತು ಮಾರ್ಗ",
  btnReset: "ಸಾಮಾನ್ಯ ಸ್ಥಿತಿಗೆ ಮರುಹೊಂದಿಸಿ",
  syncActive: "ಆಫ್‌ಲೈನ್ ಸಿಂಕ್ ಸಕ್ರಿಯ (/ ↔ /board)",
  syncConnecting: "ಸ್ಥಳೀಯ ಸಿಂಕ್ ಸಂಪರ್ಕಗೊಳ್ಳುತ್ತಿದೆ...",
  mapTitle: "5 ಕಿ.ಮೀ. ಮೈಸೂರು ಜಂಬೂ ಸವಾರಿ ರಸ್ತೆ ನಕ್ಷೆ",
  mapSubtitle:
    "ಮೈಸೂರು ಅರಮನೆ (12.3052, 76.6552) → ಬನ್ನಿಮಂಟಪ ಮೈದಾನ (12.3270, 76.6538)",
  legendSafe: "ಸುರಕ್ಷಿತ (<3)",
  legendCaution: "ಎಚ್ಚರಿಕೆ (3–5)",
  legendSurge: "ದಟ್ಟಣೆ (>5)",
  legendBypass: "108 ಪರ್ಯಾಯ ಮಾರ್ಗ",
  btnFitRoute: "5 ಕಿ.ಮೀ. ಮಾರ್ಗ ತೋರಿಸಿ",
  btnGoogleMaps: "ಗೂಗಲ್ ನಕ್ಷೆಯಲ್ಲಿ ಪರ್ಯಾಯ ಮಾರ್ಗ",
  greenCorridorActive: "108 ತುರ್ತು ಹಸಿರು ಮಾರ್ಗ ಸಕ್ರಿಯ:",
  fasterTransit: "ವೇಗದ ಪ್ರಯಾಣ",
  cycleStatusPrefix: "",
  cycleStatusSuffix: "ಸ್ಥಿತಿ ಬದಲಾಯಿಸಿ",
  densityLabel: "ಜನಸಂದಣಿ",
  camPanelTitle: "ಬಹು-ಕ್ಯಾಮೆರಾ ಸಿಸಿಟಿವಿ ಮತ್ತು ಡ್ರೋನ್ ಜಾಲ",
  camPanelSubtitle:
    "ಮಾರ್ಗದ ನೇರ ಸಿಸಿಟಿವಿ ದೃಶ್ಯಗಳು (ಕ್ಯಾಮ್ 1–4) ಮತ್ತು ಐಚ್ಛಿಕ ಡ್ರೋನ್ ಸಂಪರ್ಕ",
  roomLabel: "ಕೋಡ್:",
  cctvsLive: "ಸಿಸಿಟಿವಿ ನೇರ",
  addCctvUplink: "ಸಿಸಿಟಿವಿ ಸೇರಿಸಿ",
  hideCctvUplink: "ಸಿಸಿಟಿವಿ ಮರೆಮಾಡಿ",
  addFeedTile: "ಹೊಸ ಕ್ಯಾಮೆರಾ ಸೇರಿಸಿ",
  qrHeading: "ಬಾಹ್ಯ ಸಿಸಿಟಿವಿ / ಡ್ರೋನ್ ಕ್ಯಾಮೆರಾ ಸಂಪರ್ಕಿಸಿ",
  qrAlt: "ವಾಯುಸ್ಕ್ಯಾನ್ ಸಿಸಿಟಿವಿ ನೋಡ್ ತೆರೆಯಲು QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
  qrDescPrefix: "ಕ್ಷೇತ್ರ ಕ್ಯಾಮೆರಾ ಟರ್ಮಿನಲ್‌ನಲ್ಲಿ ಈ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ (ಅಥವಾ",
  qrDescMid: "ನಲ್ಲಿ ಕೋಡ್",
  qrDescSuffix: "ನಮೂದಿಸಿ) ನೇರ ದೃಶ್ಯವನ್ನು ಕಳುಹಿಸಿ:",
  preAssignView: "ನಿಗದಿತ ವಲಯ:",
  unitFixedCctv: "ಸ್ಥಿರ ಸಿಸಿಟಿವಿ ಕಂಬ",
  unitAerialDrone: "ವೈಮಾನಿಕ ಡ್ರೋನ್",
  copyCctvLink: "ಸಿಸಿಟಿವಿ ಲಿಂಕ್ ನಕಲಿಸಿ",
  copiedLink: "ಲಿಂಕ್ ನಕಲಿಸಲಾಗಿದೆ",
  openCameraNode: "/camera ನೋಡ್ ತೆರೆಯಿರಿ",
  detectWebcams: "ವೆಬ್‌ಕ್ಯಾಮ್ ಹುಡುಕಿ",
  newRoomCode: "ಹೊಸ ಕೋಡ್",
  sourceCorridorCctv: "ಮಾರ್ಗದ ಸಿಸಿಟಿವಿ",
  sourceLocalWebcam: "ಸ್ಥಳೀಯ ವೆಬ್‌ಕ್ಯಾಮ್",
  sourceLiveUplink: "ನೇರ ಸಿಸಿಟಿವಿ ಸಂಪರ್ಕ",
  switchToDrone: "ಡ್ರೋನ್ ಬದಲಿಸಿ",
  switchToCctv: "ಸಿಸಿಟಿವಿ ಬದಲಿಸಿ",
  badgeDrone: "ಡ್ರೋನ್",
  badgeSurge: "ತೀವ್ರ ದಟ್ಟಣೆ",
  badgeCaution: "ಎಚ್ಚರಿಕೆ",
  badgeSafe: "ಸುರಕ್ಷಿತ",
  awaitingUplinkPrefix: "ಸಂಪರ್ಕಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ:",
  telemetryLinked: "ದತ್ತಾಂಶ ಸಂಪರ್ಕಗೊಂಡಿದೆ",
  telemetryLinkedSub: "ಸಿಸಿಟಿವಿ ಮೂಲಕ ನೇರ ಜನಸಂದಣಿ ಮಾಹಿತಿ ಪಡೆಯಲಾಗುತ್ತಿದೆ",
  awaitingUplinkSub: "ಈ ದೃಶ್ಯವನ್ನು ಕಳುಹಿಸಲು /camera ಮೂಲಕ ಸಂಪರ್ಕಿಸಿ",
  linkCctvFeed: "ಸಿಸಿಟಿವಿ ಸಂಪರ್ಕಿಸಿ",
  webcamUnavailable: "ವೆಬ್‌ಕ್ಯಾಮ್ ಲಭ್ಯವಿಲ್ಲ",
  useCorridorCctv: "ಮಾರ್ಗದ ಸಿಸಿಟಿವಿ ಬಳಸಿ",
  defaultCamera: "ಮೂಲ ಕ್ಯಾಮೆರಾ",
  liveCamLabel: "ನೇರ ಕ್ಯಾಮೆರಾ",
  calibrateBtn: "ಸರಿಹೊಂದಿಸಿ",
  occLabel: "ಭರ್ತಿ",
  autoAlertLabel: "ಸ್ವಯಂ ಎಚ್ಚರಿಕೆ",
  zonesTitle: "ಪ್ರಮುಖ ಜನದಟ್ಟಣೆ ವಲಯಗಳು ಮತ್ತು ಸೌಲಭ್ಯಗಳು",
  zonesSubtitle:
    "ನೇರ ಜನಸಂದಣಿ ಮಾಪನ, ಪಾರಂಪರಿಕ ಗೋಡೆ ನಿಗಾ ಮತ್ತು ನಾಗರಿಕ ಸೌಲಭ್ಯಗಳ ದೂರ",
  zonesHint: "ಸ್ಥಿತಿ ಬದಲಾಯಿಸಲು ಯಾವುದೇ ಕಾರ್ಡ್ ಒತ್ತಿರಿ",
  personsPerM2: "ವ್ಯಕ್ತಿಗಳು / ಮೀ²",
  waterLabel: "ನೀರು",
  wcLabel: "ಶೌಚಾಲಯ",
  firstAidLabel: "ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ",
  dispatchTitle: "ಅಂತರ-ಇಲಾಖಾ ಸಮನ್ವಯ ವರದಿ",
  dispatchSubtitle:
    "ಮೈಸೂರು ಪೊಲೀಸ್, ನಗರಪಾಲಿಕೆ, 108 ಆಂಬ್ಯುಲೆನ್ಸ್ ಮತ್ತು ಅಗ್ನಿಶಾಮಕ ದಳದ ಸಮನ್ವಯ",
  openLedBoardBtn: "ರಸ್ತೆ ಎಲ್‌ಇಡಿ ಫಲಕ ತೆರೆಯಿರಿ",
  filterAll: "ಎಲ್ಲಾ",
  cmdBack: "ನಿಯಂತ್ರಣ (/)",
  boardSyncActive: "ನೇರ ಸ್ಥಳೀಯ ಸಿಂಕ್ · ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯವಿಲ್ಲ",
  boardSyncInit: "ಎಲ್‌ಇಡಿ ಫಲಕ ಸಿದ್ಧಗೊಳ್ಳುತ್ತಿದೆ...",
  ledBoardNodeLabel: "ಎಲ್‌ಇಡಿ ಫಲಕ ವಲಯ:",
  openFullscreenBoard: "ಪೂರ್ಣ ಪರದೆ /board ತೆರೆಯಿರಿ",
  fullscreenBtn: "ಪೂರ್ಣ ಪರದೆ",
  exitFullscreenBtn: "ನಿರ್ಗಮಿಸಿ",
  boardTopBanner: "ವಾಯುಸ್ಕ್ಯಾನ್ · ಮೈಸೂರು ದಸರಾ ಜಂಬೂ ಸವಾರಿ",
  boardDensityIst: "ಜನಸಂದಣಿ · IST",
  boardStatusSurge: "ತೀವ್ರ ಜನದಟ್ಟಣೆ",
  boardStatusCaution: "ಎಚ್ಚರಿಕೆ",
  boardStatusSafe: "ಸುರಕ್ಷಿತ",
  boardAmbulanceBanner: "108 ಆಂಬ್ಯುಲೆನ್ಸ್‌ಗೆ ದಾರಿ ಬಿಡಿ — ಪಕ್ಕಕ್ಕೆ ಸರಿಯಿರಿ",
  boardHeritageWarning: "ಪಾರಂಪರಿಕ ಗೋಡೆ ಅಥವಾ ಮರ ಹತ್ತಬೇಡಿ",
  boardWaterTitle: "ಕುಡಿಯುವ ನೀರು",
  boardRestroomsTitle: "ಶೌಚಾಲಯಗಳು",
  boardFirstAidTitle: "ಪ್ರಥಮ ಚಿಕಿತ್ಸಾ ಕೇಂದ್ರ",
  boardFirstAidSub: "108 ಕೇಂದ್ರ",
  futureUpdatesBtn: "ಭವಿಷ್ಯದ ನವೀಕರಣಗಳು",
  futureWipBadge: "WIP",
  futureBackToDashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ",
  futurePhasePill: "ಹಂತ 2 ಮುನ್ನೋಟ • ಯೋಜನಾ ಹಂತದಲ್ಲಿದೆ",
  futureIntroTitle:
    "ಭವಿಷ್ಯದ ನವೀಕರಣ: ನಗರವ್ಯಾಪಿ ಮೊಬೈಲ್ ಟವರ್ ಸಾಂದ್ರತೆ ಮತ್ತು ಷಡ್ಭುಜ ವಲಯಗಳು",
  futureIntroDesc:
    "ಹಂತ 1 (ಪ್ರಸ್ತುತ ನೇರ ಪ್ರದರ್ಶನ) ಸಿಸಿಟಿವಿ/ವೆಬ್‌ಕ್ಯಾಮ್ ದೃಶ್ಯಗಳ ಮೂಲಕ ಪ್ರಮುಖ ದಟ್ಟಣೆ ಸ್ಥಳಗಳನ್ನು ನಿರ್ವಹಿಸಿದರೆ, ಈ ಮುನ್ನೋಟವು ಯಾವುದೇ ಹೊಸ ರಸ್ತೆ ಹಾರ್ಡ್‌ವೇರ್ ಇಲ್ಲದೆ ಅನಾಮಧೇಯ ಟೆಲಿಕಾಂ ಟವರ್ ಸಾಂದ್ರತೆಯ ಮೂಲಕ ಸಂಪೂರ್ಣ ಮೈಸೂರಿಗೆ ವಾಯುಸ್ಕ್ಯಾನ್ ವಿಸ್ತರಿಸುವುದನ್ನು ತೋರಿಸುತ್ತದೆ.",
  futureControlsLabel: "ಹಂತ 2 ಪರೀಕ್ಷೆ",
  futureBtnChamarajaSurge: "ಮೊಬೈಲ್ ದಟ್ಟಣೆ ಪರೀಕ್ಷೆ (ಚಾಮರಾಜ ವೃತ್ತ)",
  futureBtnRailwayRush: "ರೈಲ್ವೆ ನಿಲ್ದಾಣ ಗರಿಷ್ಠ ದಟ್ಟಣೆ ಪರೀಕ್ಷೆ",
  futureBtnReset: "ಸಾಮಾನ್ಯ ಸ್ಥಿತಿಗೆ ಮರುಹೊಂದಿಸಿ",
  futureTelecomBadge: "ಸಿಮ್ಯುಲೇಟೆಡ್ ಟೆಲಿಕಾಂ API (ಪ್ರಾಯೋಗಿಕ ದತ್ತಾಂಶ)",
  futureMapTitle: "ಮೈಸೂರು ಷಡ್ಭುಜ ಟೆಲಿಕಾಂ ಸಾಂದ್ರತೆ ನಕ್ಷೆ (5 ಕಿ.ಮೀ. ಮಾರ್ಗ)",
  futureMapSubtitle:
    "ಜಂಬೂ ಸವಾರಿ ಮಾರ್ಗದ ಅನಾಮಧೇಯ ಮೊಬೈಲ್ ಟವರ್ ವಲಯದ ಸಾಂದ್ರತೆ ನೋಡಲು ಯಾವುದೇ ಷಡ್ಭುಜವನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ",
  futureLegendSafe: "ಸುರಕ್ಷಿತ (<3 p/m²)",
  futureLegendCaution: "ಎಚ್ಚರಿಕೆ (3–5 p/m²)",
  futureLegendCritical: "ತೀವ್ರ (>5 p/m²)",
  futureLegendTower: "ಸೆಲ್ ಟವರ್ ವಲಯ",
  futureHexIdLabel: "ಷಡ್ಭುಜ ವಲಯ ID",
  futureAreaNameLabel: "ಪ್ರದೇಶದ ಹೆಸರು",
  futureDevicesLabel: "ಸಿಮ್ಯುಲೇಟೆಡ್ ಸಕ್ರಿಯ ಸಾಧನಗಳು",
  futureDevicesUnit: "ಸಾಧನಗಳು",
  futureStatusLabel: "ಸ್ಥಿತಿ",
  futurePrimarySourceLabel: "ಮುಖ್ಯ ಮೂಲ",
  futurePrimarySourceValue: "ಅನಾಮಧೇಯ ಸೆಲ್ ಟವರ್ ವಲಯ",
  futureSectorLabel: "ಟವರ್ ವಲಯ",
  futureClickHexHint: "ವಲಯದ ವಿವರ ನೋಡಲು ನಕ್ಷೆಯಲ್ಲಿನ ಯಾವುದೇ ಷಡ್ಭುಜವನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ",
  futureSummaryHexes: "ಸಕ್ರಿಯ ಷಡ್ಭುಜ ವಲಯಗಳು",
  futureSummaryDevices: "ಮಾರ್ಗದ ಅಂದಾಜು ಸಾಧನಗಳು",
  futureSummaryPeak: "ಗರಿಷ್ಠ ಷಡ್ಭುಜ ಸಾಂದ್ರತೆ",
  futureRoadmapTitle: "ವಾಯುಸ್ಕ್ಯಾನ್ 3-ಹಂತದ ವಿಸ್ತರಣಾ ಯೋಜನೆ",
  futureRoadmapSubtitle:
    "ಪ್ರಮುಖ ಸ್ಥಳಗಳ ಕ್ಯಾಮೆರಾಗಳಿಂದ ನಗರವ್ಯಾಪಿ ಅನಾಮಧೇಯ ಟೆಲಿಕಾಂ ಷಡ್ಭುಜ ಜಾಲದವರೆಗೆ",
  futurePhase1Title: "ಹಂತ 1 (ಈಗ ಸಿದ್ಧ — ನೇರ ಪ್ರದರ್ಶನ)",
  futurePhase1Tag: "ಈಗ ಸಕ್ರಿಯ",
  futurePhase1Desc:
    "ಪ್ರಮುಖ ಸ್ಥಳಗಳ ಸಿಸಿಟಿವಿ/ವೆಬ್‌ಕ್ಯಾಮ್ ಸಾಂದ್ರತೆ, ಮೈಸೂರು ನಕ್ಷೆ, 108 ಹಸಿರು ಮಾರ್ಗ ಮತ್ತು ದ್ವಿಭಾಷಾ /board ಎಲ್‌ಇಡಿ ಫಲಕ.",
  futurePhase2Title: "ಹಂತ 2 (ಯೋಜನೆಯಲ್ಲಿ — ಈ ಮುನ್ನೋಟ)",
  futurePhase2Tag: "ಯೋಜನೆಯಲ್ಲಿ",
  futurePhase2Desc:
    "ಹೊಸ ರಸ್ತೆ ಹಾರ್ಡ್‌ವೇರ್ ಇಲ್ಲದೆ ನಗರವ್ಯಾಪಿ ವಿಸ್ತರಣೆಗಾಗಿ ಅನಾಮಧೇಯ ಮೊಬೈಲ್ ಟವರ್ ಸಾಂದ್ರತೆಯನ್ನು ಷಡ್ಭುಜ ವಲಯಗಳಿಗೆ ಜೋಡಿಸುವುದು.",
  futurePhase3Title: "ಹಂತ 3 (ಭವಿಷ್ಯ — ವರ್ಷ 2)",
  futurePhase3Tag: "ವರ್ಷ 2",
  futurePhase3Desc:
    "ತೀವ್ರ ಜನದಟ್ಟಣೆಯ ಸ್ಥಳಗಳಲ್ಲಿ ಐಚ್ಛಿಕ ಡ್ರೋನ್ ದೃಶ್ಯ ಸಂಯೋಜನೆ.",
};

export function getUIStrings(mode: LanguageMode): UIStrings {
  if (mode === "kn") return KN_STRINGS;
  return EN_STRINGS;
}

export function getZoneName(zone: CorridorZone, mode: LanguageMode): string {
  return mode === "kn" ? zone.nameKn : zone.name;
}

export function getZoneStatusLabel(
  status: ZoneStatus,
  mode: LanguageMode
): string {
  if (mode === "kn") {
    if (status === "critical") return "ತೀವ್ರ ಜನದಟ್ಟಣೆ";
    if (status === "caution") return "ಎಚ್ಚರಿಕೆ";
    return "ಸುರಕ್ಷಿತ";
  }
  return status.toUpperCase();
}

export function getFeedKindBadge(
  feedKind: FeedKind,
  camBadgeLabel: string,
  mode: LanguageMode
): string {
  if (mode === "kn") {
    if (feedKind === "drone") return "ಡ್ರೋನ್";
    const numMatch = camBadgeLabel.match(/\d+/);
    return numMatch ? `ಕ್ಯಾಮ್ ${numMatch[0]}` : "ಕ್ಯಾಮ್";
  }
  return feedKind === "drone" ? "Drone" : camBadgeLabel;
}

const BYPASS_KN: Record<string, string> = {
  "Albert Victor Rd": "ಆಲ್ಬರ್ಟ್ ವಿಕ್ಟರ್ ರಸ್ತೆ",
  "Albert Victor Parallel Lane": "ಆಲ್ಬರ್ಟ್ ವಿಕ್ಟರ್ ಪರ್ಯಾಯ ರಸ್ತೆ",
  "Dhanvantri Rd Bypass": "ಧನ್ವಂತರಿ ರಸ್ತೆ ಪರ್ಯಾಯ ಮಾರ್ಗ",
  "New Sayyaji Rao Parallel Rd": "ಹೊಸ ಸಯ್ಯಾಜಿ ರಾವ್ ಪರ್ಯಾಯ ರಸ್ತೆ",
  "Irwin Rd Feeder": "ಇರ್ವಿನ್ ರಸ್ತೆ ಸಂಪರ್ಕ ಮಾರ್ಗ",
  "Highway Service Lane": "ಹೆದ್ದಾರಿ ಸೇವಾ ರಸ್ತೆ",
};

export function getBypassNameKn(road: string): string {
  return BYPASS_KN[road] || road;
}

export function getZoneActionText(
  zone: CorridorZone,
  mode: LanguageMode
): string {
  if (mode !== "kn") return zone.recommendedAction;
  const bypassKn = getBypassNameKn(zone.bypassRoadName);
  if (zone.status === "critical") {
    return `${bypassKn} ಕಡೆಗೆ ಜನರನ್ನು ತಿರುಗಿಸಿ · 12 ಪೊಲೀಸರು ಮತ್ತು ಎಲ್‌ಇಡಿ ಎಚ್ಚರಿಕೆ ಸಕ್ರಿಯ`;
  }
  if (zone.status === "caution") {
    return `ಪ್ರವೇಶ ಬ್ಯಾರಿಕೇಡ್‌ಗಳಲ್ಲಿ ನಿಯಂತ್ರಿಸಿ · ${bypassKn} ಮುಕ್ತವಾಗಿಡಿ`;
  }
  if (zone.id === "mysuru-railway-station") {
    return "ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ನಿರ್ಗಮನ ನಿಯಂತ್ರಿತವಾಗಿದೆ · ಶಟಲ್ ಬಸ್ ಮಾರ್ಗ ಮುಕ್ತ";
  }
  return "ಸಾಮಾನ್ಯ ಮೆರವಣಿಗೆ ಸಂಚಾರ · ನಿಯಮಿತ ಗಸ್ತು ಮುಂದುವರಿಸಿ";
}

export function getHeritageAlertText(
  zone: CorridorZone,
  mode: LanguageMode
): string {
  if (mode !== "kn") return zone.heritageAlert;
  if (zone.status === "critical") {
    return "ಎಚ್ಚರಿಕೆ: ಕಮಾನುಗಳ ಬಳಿ ಪಾರಂಪರಿಕ ಗೋಡೆ ಹತ್ತುತ್ತಿರುವುದು ಕಂಡುಬಂದಿದೆ";
  }
  if (zone.status === "caution") {
    return "ಪಾರಂಪರಿಕ ಗೋಡೆಗಳು ಮತ್ತು ಸಾಲು ಮರಗಳ ಮೇಲೆ ನಿಗಾ ಇರಿಸಿ";
  }
  return "ಸುತ್ತಲಿನ ಪ್ರದೇಶ ಸುರಕ್ಷಿತ · ಗೋಡೆ/ಮರ ಹತ್ತುವಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ";
}

export function getTrendText(zone: CorridorZone, mode: LanguageMode): string {
  if (mode !== "kn") return zone.trendDelta;
  if (zone.trendDelta === "Steady") return "ಸ್ಥಿರ";
  return zone.trendDelta.replace("/min", "/ನಿ");
}

const AGENCY_KN: Record<AgencyType, string> = {
  "Mysuru Police": "ಮೈಸೂರು ಪೊಲೀಸ್",
  MCC: "ಮೈಸೂರು ನಗರಪಾಲಿಕೆ",
  "108 Ambulance": "108 ಆಂಬ್ಯುಲೆನ್ಸ್",
  "Fire Services": "ಅಗ್ನಿಶಾಮಕ ದಳ",
};

export function getAgencyLabel(
  agency: AgencyType,
  mode: LanguageMode
): string {
  return mode === "kn" ? AGENCY_KN[agency] : agency;
}

const ZONE_LABEL_KN: Record<string, string> = {
  "Corridor Wide": "ಸಂಪೂರ್ಣ ಮಾರ್ಗ",
  "Mysore Palace": "ಮೈಸೂರು ಅರಮನೆ",
  "Chamaraja Circle": "ಚಾಮರಾಜ ವೃತ್ತ",
  "KR Circle": "ಕೆ.ಆರ್. ವೃತ್ತ",
  "Sayyaji Rao Road": "ಸಯ್ಯಾಜಿ ರಾವ್ ರಸ್ತೆ",
  "Devaraja Market": "ದೇವರಾಜ ಮಾರುಕಟ್ಟೆ",
  "Mysuru Railway Station": "ಮೈಸೂರು ರೈಲ್ವೆ ನಿಲ್ದಾಣ",
  "Bannimantap Grounds": "ಬನ್ನಿಮಂಟಪ ಮೈದಾನ",
  "Bypass Corridor": "ಪರ್ಯಾಯ ಮಾರ್ಗ",
  "Street LED Boards": "ರಸ್ತೆ ಎಲ್‌ಇಡಿ ಫಲಕಗಳು",
};

export function getDispatchZoneLabel(
  zoneName: string,
  mode: LanguageMode
): string {
  if (mode !== "kn") return zoneName;
  return ZONE_LABEL_KN[zoneName] || zoneName;
}

export function getDispatchMessage(
  entry: DispatchEntry,
  mode: LanguageMode
): string {
  if (mode !== "kn") return entry.message;

  const msg = entry.message;
  if (msg.includes("6,300+ personnel deployed")) {
    return "5 ಕಿ.ಮೀ. ಜಂಬೂ ಸವಾರಿ ಮಾರ್ಗದಲ್ಲಿ 6,300+ ಪೊಲೀಸರ ನಿಯೋಜನೆ. ಆಫ್‌ಲೈನ್ ಎಲ್‌ಇಡಿ ಸಿಂಕ್ ಸಕ್ರಿಯ.";
  }
  if (msg.includes("14 LED street boards verified")) {
    return "14 ರಸ್ತೆ ಎಲ್‌ಇಡಿ ಫಲಕಗಳು ಪರಿಶೀಲನೆಗೊಂಡಿವೆ; ಕುಡಿಯುವ ನೀರು ಮತ್ತು ಶೌಚಾಲಯ ಸಿದ್ಧ.";
  }
  if (msg.includes("ALS Unit KA09-G-1084 on standby")) {
    return "ಆಲ್ಬರ್ಟ್ ವಿಕ್ಟರ್ ರಸ್ತೆ ಪರ್ಯಾಯ ಸ್ಥಳದಲ್ಲಿ 108 ಘಟಕ KA09-G-1084 ಸನ್ನದ್ಧವಾಗಿದೆ.";
  }
  if (msg.includes("Station concourse exits clear")) {
    return "ರೈಲ್ವೆ ನಿಲ್ದಾಣದ ನಿರ್ಗಮನ ದ್ವಾರಗಳು ಮುಕ್ತ; 106k ಪ್ರಯಾಣಿಕರ ದಟ್ಟಣೆ ಇರ್ವಿನ್ ರಸ್ತೆ ಮೂಲಕ ನಿಯಂತ್ರಣ.";
  }
  if (msg.includes("CRITICAL SURGE (6.4 p/m²)")) {
    return "ತೀವ್ರ ಜನದಟ್ಟಣೆ (6.4 p/m²): ಜನರನ್ನು ಆಲ್ಬರ್ಟ್ ವಿಕ್ಟರ್ ಪರ್ಯಾಯ ರಸ್ತೆಗೆ ತಿರುಗಿಸಲಾಗುತ್ತಿದೆ. ಗಸ್ತು ತಂಡ ನಿಯೋಜನೆ.";
  }
  if (msg.includes("Street LED Board #02 switched")) {
    return "ರಸ್ತೆ ಎಲ್‌ಇಡಿ ಫಲಕ #02 ಆಫ್‌ಲೈನ್ ಜಾಲದ ಮೂಲಕ ಕೆಂಪು ಪರ್ಯಾಯ ಸೂಚನೆಗೆ ('ಎಡ ಪರ್ಯಾಯ ರಸ್ತೆ ಬಳಸಿ') ಬದಲಾಯಿಸಲಾಗಿದೆ.";
  }
  if (msg.includes("Secondary spill-over")) {
    return "ಹೆಚ್ಚುವರಿ ಜನಸಂದಣಿ (4.3 p/m²) ನಿಗಾದಲ್ಲಿದೆ; ರಕ್ಷಣಾ ಮಾರ್ಗದ ಬ್ಯಾರಿಕೇಡ್ ಮುಕ್ತವಾಗಿದೆ.";
  }
  if (msg.includes("Heat-Stroke 108 ALS routed around RED")) {
    return "ಉಷ್ಣಾಘಾತ ರೋಗಿಯ 108 ಆಂಬ್ಯುಲೆನ್ಸ್ ಅನ್ನು ಆಲ್ಬರ್ಟ್ ವಿಕ್ಟರ್ → ಧನ್ವಂತರಿ ಹಸಿರು ಮಾರ್ಗದಲ್ಲಿ ಕಳುಹಿಸಲಾಗಿದೆ (42% ವೇಗದ ಪ್ರಯಾಣ).";
  }
  if (msg.includes("Heat-Stroke 108 ALS Emergency Green Corridor locked")) {
    return "ಉಷ್ಣಾಘಾತ ರೋಗಿಯ 108 ಆಂಬ್ಯುಲೆನ್ಸ್‌ಗೆ ಪರ್ಯಾಯ ರಸ್ತೆಯಲ್ಲಿ ತುರ್ತು ಹಸಿರು ಮಾರ್ಗ ಸಕ್ರಿಯ (42% ವೇಗದ ಪ್ರಯಾಣ).";
  }
  if (msg.includes("Green Corridor signal hold active")) {
    return "4 ಜಂಕ್ಷನ್‌ಗಳಲ್ಲಿ ಹಸಿರು ಮಾರ್ಗ ಸಿಗ್ನಲ್ ತಡೆ ಸಕ್ರಿಯ; KA09-G-1084 ಕ್ಕೆ ದಾರಿ ಮುಕ್ತಗೊಳಿಸಲಾಗುತ್ತಿದೆ.";
  }
  if (msg.includes("Priority yield banner pushed")) {
    return "ಚಾಮರಾಜ ವೃತ್ತ ಮತ್ತು ಕೆ.ಆರ್. ವೃತ್ತದ ಎಲ್‌ಇಡಿ ಫಲಕಗಳಿಗೆ 108 ಆದ್ಯತಾ ಸೂಚನೆ ಕಳುಹಿಸಲಾಗಿದೆ.";
  }
  if (msg.includes("All 7 corridor zones stabilized")) {
    return "ಎಲ್ಲಾ 7 ವಲಯಗಳು ಸಾಮಾನ್ಯ ಸ್ಥಿತಿಗೆ (<3.0 p/m²) ಮರಳಿವೆ. ಹಸಿರು ಮಾರ್ಗ ಹಿಂಪಡೆಯಲಾಗಿದೆ; ಎಲ್‌ಇಡಿ ಫಲಕಗಳು 'ಮಾರ್ಗ ಮುಕ್ತವಾಗಿದೆ' ಸ್ಥಿತಿಗೆ ಮರಳಿವೆ.";
  }
  if (msg.includes("Manual zone override")) {
    return `ವಲಯದ ಸ್ಥಿತಿ ಬದಲಾಯಿಸಲಾಗಿದೆ: ${msg.split("→")[1]?.trim() || msg}`;
  }
  if (msg.includes("CV auto-alert")) {
    return `ಕ್ಯಾಮೆರಾ ಸ್ವಯಂ ಎಚ್ಚರಿಕೆ: ದಟ್ಟಣೆ ಹೆಚ್ಚಾಗಿದೆ. ${
      entry.severity === "critical"
        ? "ಎಲ್‌ಇಡಿ ಪರ್ಯಾಯ ಮಾರ್ಗ ಸೂಚನೆ ಸಕ್ರಿಯ."
        : "ಎಚ್ಚರಿಕೆ ಬ್ಯಾರಿಕೇಡ್ ಸೂಚನೆ."
    }`;
  }
  return msg;
}
